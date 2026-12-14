import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

// Issue #37 and homelab project-start §2.16: the app installs from Add to Home Screen, so the manifest, its icons
// and the iOS touch icon are part of the product. These pin the file set web/icon/make.sh writes.

type Icon = { src: string; sizes: string; type: string; purpose?: string };

const manifest = JSON.parse(readFileSync('static/manifest.webmanifest', 'utf8')) as {
	name: string;
	short_name: string;
	start_url: string;
	scope: string;
	display: string;
	theme_color: string;
	background_color: string;
	icons: Icon[];
};
const appHtml = readFileSync('src/app.html', 'utf8');

// pngSize reads the width and height from a PNG's IHDR chunk, which always starts at byte 16.
function pngSize(path: string): string {
	const b = readFileSync(path);
	expect(b.subarray(1, 4).toString('latin1'), path).toBe('PNG');
	return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
}

// minAlpha decodes an 8-bit RGBA PNG far enough to return its lowest alpha value: join the IDAT chunks, inflate,
// and undo each row's filter (PNG spec §9), since a filtered byte is a difference, not the pixel.
function minAlpha(path: string): number {
	const b = readFileSync(path);
	const w = b.readUInt32BE(16);
	const h = b.readUInt32BE(20);
	expect([b[24], b[25], b[28]], `${path}: 8-bit RGBA, not interlaced`).toEqual([8, 6, 0]);
	const idat: Buffer[] = [];
	for (let at = 8; at < b.length;) {
		const len = b.readUInt32BE(at);
		if (b.toString('latin1', at + 4, at + 8) === 'IDAT') idat.push(b.subarray(at + 8, at + 8 + len));
		at += 12 + len;
	}
	const raw = inflateSync(Buffer.concat(idat));
	const stride = w * 4;
	let prev = new Uint8Array(stride);
	let min = 255;
	for (let y = 0; y < h; y++) {
		const filter = raw[y * (stride + 1)];
		const row = new Uint8Array(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
		// Every index below is inside the row; `?? 0` is only there for noUncheckedIndexedAccess.
		for (let i = 0; i < stride; i++) {
			const a = i >= 4 ? (row[i - 4] ?? 0) : 0;
			const c = i >= 4 ? (prev[i - 4] ?? 0) : 0;
			const up = prev[i] ?? 0;
			let pred = 0;
			if (filter === 1) pred = a;
			else if (filter === 2) pred = up;
			else if (filter === 3) pred = (a + up) >> 1;
			else if (filter === 4) {
				const p = a + up - c;
				const pa = Math.abs(p - a);
				const pb = Math.abs(p - up);
				const pc = Math.abs(p - c);
				pred = pa <= pb && pa <= pc ? a : pb <= pc ? up : c;
			}
			row[i] = ((row[i] ?? 0) + pred) & 0xff;
		}
		for (let i = 3; i < stride; i += 4) min = Math.min(min, row[i] ?? 0);
		prev = row;
	}
	return min;
}

describe('the web manifest', () => {
	it('has what an installable app needs', () => {
		expect(manifest.name).toBe('pixelsort-go');
		expect(manifest.short_name).toBeTruthy();
		expect(manifest.start_url).toBe('/');
		expect(manifest.scope).toBe('/');
		expect(manifest.display).toBe('standalone');
		expect(manifest.theme_color).toMatch(/^#[0-9a-f]{6}$/);
		expect(manifest.background_color).toMatch(/^#[0-9a-f]{6}$/);
	});

	it('lists 192 and 512 for both purposes, as separate entries', () => {
		for (const purpose of ['any', 'maskable']) {
			const sizes = manifest.icons.filter((i) => i.purpose === purpose).map((i) => i.sizes);
			expect(sizes, purpose).toEqual(expect.arrayContaining(['192x192', '512x512']));
		}
		// "any maskable" on one file lets the launcher crop the art meant to be seen whole.
		for (const icon of manifest.icons) expect(icon.purpose, icon.src).not.toMatch(/\s/);
	});

	it('points every icon at a file of the size it claims', () => {
		for (const icon of manifest.icons) {
			expect(icon.type, icon.src).toBe('image/png');
			expect(pngSize(`static${icon.src}`), icon.src).toBe(icon.sizes);
		}
	});
});

describe('the shell', () => {
	it('links the manifest', () => {
		expect(appHtml).toContain('<link rel="manifest" href="/manifest.webmanifest"');
	});

	it('links an opaque 180 touch icon, the only one iOS reads', () => {
		expect(appHtml).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png"');
		expect(pngSize('static/apple-touch-icon.png')).toBe('180x180');
		// iOS ignores alpha and paints its own corners, so a transparent pixel would come out black.
		expect(minAlpha('static/apple-touch-icon.png')).toBe(255);
	});

	it('links a favicon that exists', () => {
		const href = /<link rel="icon" href="([^"]+)"/.exec(appHtml)?.[1];
		expect(href).toBeTruthy();
		expect(existsSync(`static${href}`), href).toBe(true);
	});
});

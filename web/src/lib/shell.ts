// pixelsort-go's half of the shell cache rule (homelab docs/project-start.md §2.16, pixelsort-go issue #38):
// its cache prefix and the paths that are always data. Everything else — the precache list, the fetch
// decision, the build key, the worker itself — is the house package, `@autumnsgrove/shell`, and
// `shell.test.ts` runs that package's conformance kit against this policy, so every app is held to the same
// cases.
//
// The data paths are pixelsort-go's own: the API (runs, images, recipes, shares and exports) and the health
// probe. The samples and fonts under static/ are the app's own build and are precached with it.
//
// The conformance kit is deliberately NOT imported here: the worker entry imports this file, and the kit is
// test code — importing it here would ship it inside service-worker.js.

import type { Policy } from '@autumnsgrove/shell';

/** Every cache pixelsort-go owns starts with this, so activation drops only its own old versions. */
export const CACHE_PREFIX = 'pixelsort-shell-';

export const policy: Policy = {
	cachePrefix: CACHE_PREFIX,
	dataPaths: ['/api', '/healthz']
};

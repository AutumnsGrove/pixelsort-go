/// <reference no-default-lib="true" />
/// <reference lib="esnext" />
/// <reference lib="webworker" />

// The shell-caching worker (homelab rule 2.16, pixelsort-go issue #38). All of it is the house package: the
// precache list, the cache-first fetch decision, the kept previous build, the cache reads that pass
// `ignoreVary` and the install/activate/fetch wiring live in `@autumnsgrove/shell`. What stays here is the
// one thing that is pixelsort-go's own — the kit 3 imports that hand over this build's file lists and its
// digest (vite.config.ts makes `version` the content digest of the build's sources, so a release turns the
// cache over and `_app/version.json` moves).

import { version } from '$app/env';
import { assets, immutable } from '$app/manifest';
import { shellWorker } from '@autumnsgrove/shell';
import { policy } from '../lib/shell';

// The engine is left out of the precache. It is a 4.9 MB build artefact that the app downloads on purpose,
// with its own stall detection, retries, loading state and error dialog (src/lib/engine/loader.ts) — precaching
// it would pull it on every first visit, take the download out of the app's hands, and break the e2e spec that
// models a dropped connection. It is not precached, not under /_app/immutable/ and not a navigation, so the
// worker's route() leaves it to the network untouched.
const shellAssets = assets.filter(({ path }) => !path.endsWith('engine.wasm'));

shellWorker({ ...policy, version, immutable, assets: shellAssets });

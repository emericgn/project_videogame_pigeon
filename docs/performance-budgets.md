# Performance Budgets

These budgets keep the first playable browser build small enough to load
quickly and leave room for future zones, theme packs, audio, and UI polish.

Run the full production budget check with:

```sh
npm run performance:budgets
```

The command builds `dist/` and then runs
`scripts/check-performance-budgets.mjs`. To inspect an existing build without
building again, run:

```sh
node scripts/check-performance-budgets.mjs --dist dist
```

## Production Output Budgets

The Node checker uses the generated `dist/` directory as the source of truth.
Source maps are tracked separately because they are production artifacts but not
runtime download payload.

| Budget | Limit | Notes |
| --- | ---: | --- |
| Runtime payload | 2 MiB | All `dist/` files except `.map` files. |
| Runtime assets | 2 MiB | Runtime files under `dist/assets/`, except `.map` files. |
| Largest runtime file | 1.6 MiB | Guards the initial Phaser entry chunk and future large assets. |
| Source maps | 12 MiB | Keeps diagnostic output bounded while Vite sourcemaps are enabled. |
| Total `dist/` output | 14 MiB | Includes runtime files and source maps. |
| Runtime requests | 12 files | Counts runtime files in `dist/`, excluding source maps. |
| Estimated initial load | 3.5 seconds | Uses gzip for text assets, 200 KiB/s throughput, 150 ms RTT per runtime file, and 500 ms browser boot allowance. |

If a budget fails, prefer reducing the added asset or splitting optional content
out of the first load. Raise a budget only when the change is intentional and
the ADR is updated with the reason.

## Current Main Baseline

Measured on 2026-06-23 from `main` commit `076cec93ac5f` with
`npm run performance:budgets`, which runs `npm run build` before checking
`dist/`. All enforced checks passed, but the startup chunk and estimated load
time are close to their current limits.

| Metric | Current | Limit | Headroom |
| --- | ---: | ---: | ---: |
| Runtime payload | 1,670,165 bytes (1.59 MiB) | 2.00 MiB | 416.98 KiB |
| Runtime assets | 1,669,491 bytes (1.59 MiB) | 2.00 MiB | 417.64 KiB |
| Largest runtime file | 1,644,622 bytes (1.57 MiB) | 1.60 MiB | 32.32 KiB |
| Source maps | 10,934,470 bytes (10.43 MiB) | 12.00 MiB | 1.57 MiB |
| Total `dist/` output | 12,604,635 bytes (12.02 MiB) | 14.00 MiB | 1.98 MiB |
| Runtime requests | 4 files | 12 files | 8 files |
| Estimated initial load | 3,455 ms (3.46 s) | 3.50 s | 45 ms |

The largest runtime file is `assets/index-CqUWwpBU.js`. The measured runtime
files are `index.html`, one CSS asset, one JavaScript chunk, and one direct PNG
asset. The compressed transfer estimate is 482,123 bytes (470.82 KiB).

Current committed `paris_paper_cutout` atlas inventory is separate from the
generated `dist/` output. The build above does not emit atlas page files yet;
some generated atlas groups remain inventory for future runtime wiring while
the current build still imports selected processed PNGs directly.

| Atlas group | Page PNG | Metadata JSON | Pair total | Page | Frames |
| --- | ---: | ---: | ---: | ---: | ---: |
| `forest` | 207.66 KiB | 39.62 KiB | 247.28 KiB | 512 x 414 | 108 |
| `catacombes` | 188.71 KiB | 57.72 KiB | 246.42 KiB | 512 x 376 | 160 |
| `metro` | 413.32 KiB | 0.99 KiB | 414.30 KiB | 806 x 524 | 2 |
| `ui` | 8.02 KiB | 2.35 KiB | 10.36 KiB | 104 x 70 | 6 |
| `vfx` | 10.76 KiB | 3.50 KiB | 14.27 KiB | 104 x 104 | 9 |
| `batch1-runtime-decor` | 34.76 KiB | 2.38 KiB | 37.15 KiB | 234 x 150 | 6 |
| `batch1-path-candidates` | 489.96 KiB | 1.71 KiB | 491.67 KiB | 1002 x 500 | 4 |
| `batch2-runtime-decor` | 26.65 KiB | 3.79 KiB | 30.45 KiB | 228 x 117 | 10 |

Atlas totals are 1,379.84 KiB of PNG pages, 112.06 KiB of metadata, and
1,491.90 KiB across all page/metadata pairs. The largest atlas page and largest
atlas pair are both `batch1-path-candidates`. The existing atlas grouping
metadata already records `maxPageSize` as 2048 x 2048, `padding` as 2, and
`packingStatus` as `packed`; later P8.8 work can build on those groups instead
of inventing path-based exceptions.

## Frame-Rate Budget

When `?debug=1` or `?e2e=1` is present, the game publishes a rolling frame-rate
sample on `window.__PARIS_PIGEON_DEBUG__.performance.frameRate`.

The current acceptance target for browser smoke or manual validation is:

- average FPS: at least 50 over the latest 120 frames
- minimum rolling FPS: at least 30 over the latest 120 frames
- viewport: 960 x 540 game canvas, after the scene has settled

The debug object reports `averageFps`, `minimumFps`, `sampledFrames`, and
`windowMs` so future Playwright smoke tests can assert the same criteria without
reaching into Phaser internals.

# Performance Budgets

Budgets keep first playable browser load small while leaving room for zones,
theme packs, audio, and UI polish.

Run:

```sh
npm run performance:budgets
```

This builds `dist/` and runs `scripts/check-performance-budgets.mjs`. To check
an existing build:

```sh
node scripts/check-performance-budgets.mjs --dist dist
```

## Production Output

The Node checker treats generated `dist/` as source of truth. Source maps are
tracked separately because they are production artifacts, not runtime payload.

| Budget | Limit | Notes |
| --- | ---: | --- |
| Runtime payload | 2 MiB | All `dist/` files except `.map`. |
| Runtime assets | 2 MiB | `dist/assets/` except `.map`. |
| Largest runtime file | 1.6 MiB | Guards Phaser entry chunk and future large assets. |
| Source maps | 12 MiB | Bounds diagnostics while Vite sourcemaps are enabled. |
| Total `dist/` output | 14 MiB | Runtime plus source maps. |
| Runtime requests | 12 files | Runtime files excluding source maps. |
| Estimated initial load | 3.5 seconds | gzip text assets, 200 KiB/s, 150 ms RTT/file, 500 ms browser boot. |

If a budget fails, prefer reducing/splitting optional content out of first load.
Raise a budget only intentionally and with ADR/docs updates.

## Current Main Baseline

Measured 2026-06-23 from `main` commit `076cec93ac5f` with
`npm run performance:budgets`. All checks passed, but startup chunk and
estimated load time are close to limits.

| Metric | Current | Limit | Headroom |
| --- | ---: | ---: | ---: |
| Runtime payload | 1,670,165 bytes (1.59 MiB) | 2.00 MiB | 416.98 KiB |
| Runtime assets | 1,669,491 bytes (1.59 MiB) | 2.00 MiB | 417.64 KiB |
| Largest runtime file | 1,644,622 bytes (1.57 MiB) | 1.60 MiB | 32.32 KiB |
| Source maps | 10,934,470 bytes (10.43 MiB) | 12.00 MiB | 1.57 MiB |
| Total `dist/` output | 12,604,635 bytes (12.02 MiB) | 14.00 MiB | 1.98 MiB |
| Runtime requests | 4 files | 12 files | 8 files |
| Estimated initial load | 3,455 ms (3.46 s) | 3.50 s | 45 ms |

Largest runtime file: `assets/index-CqUWwpBU.js`. Runtime files: `index.html`,
one CSS asset, one JS chunk, one direct PNG. Compressed transfer estimate:
482,123 bytes (470.82 KiB).

Committed `paris_paper_cutout` atlas inventory is separate from `dist/`; the
build above does not emit atlas pages yet.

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

Atlas totals: 1,379.84 KiB PNG, 112.06 KiB metadata, 1,491.90 KiB combined.
Largest page/pair: `batch1-path-candidates`. Existing metadata already records
`maxPageSize` 2048 x 2048, `padding` 2, and `packingStatus: packed`.

## Frame Rate

With `?debug=1` or `?e2e=1`, the game publishes
`window.__PARIS_PIGEON_DEBUG__.performance.frameRate`.

Acceptance target after scene settle:

- average FPS >= 50 over latest 120 frames
- minimum rolling FPS >= 30 over latest 120 frames
- viewport: 960 x 540 game canvas

Debug fields: `averageFps`, `minimumFps`, `sampledFrames`, `windowMs`.

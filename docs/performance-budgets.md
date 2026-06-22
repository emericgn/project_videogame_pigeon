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

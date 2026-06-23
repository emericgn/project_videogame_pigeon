# Performance Budgets

Budgets keep first playable browser load small while allowing richer lazy
loaded zone art, theme packs, audio later, and UI polish.

Run:

```sh
npm run performance:budgets
```

This builds `dist/` and runs `scripts/check-performance-budgets.mjs`. To check
an existing build:

```sh
node scripts/check-performance-budgets.mjs --dist dist
```

For machine-readable output:

```sh
node scripts/check-performance-budgets.mjs --dist dist --json
```

## Budget Model

ADR `0019` supersedes the broad ADR `0006` runtime payload model. The checker
now separates first-load files from lazy-loaded chunks and tracks visual packs
from `assets/atlases/paris_paper_cutout/runtime-packs.json`.

| Budget | Limit | Notes |
| --- | ---: | --- |
| First-load payload | 2 MiB | `index.html`, HTML-referenced runtime files, and startup pack assets. |
| Largest first-load file | 1.6 MiB | Guards the initial JS/CSS/art chunk. |
| First-load requests | 12 files | Runtime files needed before first playable scene. |
| Estimated first load | 3.5 seconds | gzip text assets, 200 KiB/s, 150 ms RTT/file, 500 ms browser boot. |
| Source maps | 12 MiB | Tracked separately; maps are production artifacts, not runtime payload. |
| Total `dist/` output | 16 MiB | Runtime files plus source maps. |
| Total runtime art/content | 8 MiB | Visual/audio/content packs intended for runtime use. |
| Largest atlas page PNG | 512 KiB | Per atlas page, independent of pack total. |
| Normal zone/theme visual pack | 512 KiB | Non-startup, non-optional zone/theme pack before audio. |

If a budget fails, split optional content out of first load before raising a
limit. Hero-scene or unusually dense visual packs need explicit ADR/docs review.

## Load Phases

Runtime packs live in
`assets/atlases/paris_paper_cutout/runtime-packs.json`.

| Load phase | First-load? | Use |
| --- | --- | --- |
| `startup` | Yes | UI and critical shared startup visuals. |
| `zone-entry` | No | Lazy zone/theme art loaded for active city, metro, nature, restaurant, or interiors content. |
| `transition-prefetch` | No | Optional or preloaded assets for upcoming transitions. |

The report prints:

- first-load metrics and first-load request count
- lazy-loaded files and lazy request count
- theme pack totals
- atlas page totals and largest page
- checks for first-load, source maps, total runtime art/content, atlas pages,
  and normal zone/theme packs

## Current P8.8 Validation Snapshot

Snapshot from `node scripts/check-performance-budgets.mjs --dist dist --json`
after the P8.8 lazy-pack build.

Theme: `paris_paper_cutout`

| Pack | Group | Phase | Scope | Total |
| --- | --- | --- | --- | ---: |
| `ui-startup` | `ui` | `startup` | startup | 14.08 KiB |
| `shared-vfx-startup` | `shared` | `startup` | optional startup | 2.19 KiB |
| `shared-zone-visuals` | `shared` | `zone-entry` | city, metro, restaurant, nature, `catacombes_service_tunnels` | 7.15 KiB |
| `city-zone-visuals` | `city` | `zone-entry` | city | 15.15 KiB |
| `metro-zone-visuals` | `metro` | `zone-entry` | metro, `stalingrad_ticket_court` | 20.30 KiB |
| `nature-zone-visuals` | `nature` | `zone-entry` | nature, `bois_vincennes_night_clearing` | 52.09 KiB |
| `interiors-zone-visuals` | `interiors` | `zone-entry` | `catacombes_service_tunnels`, `zone_marais_gallery_terrasse` | 11.35 KiB |

Total runtime art/content from runtime pack metadata: 122.32 KiB of 8 MiB.

Per-zone/theme totals from current pack metadata:

| Zone/theme key | Packs | Total |
| --- | --- | ---: |
| `kind:city` | `shared-zone-visuals`, `city-zone-visuals` | 22.30 KiB |
| `kind:metro` | `shared-zone-visuals`, `metro-zone-visuals` | 27.45 KiB |
| `kind:nature` | `shared-zone-visuals`, `nature-zone-visuals` | 59.24 KiB |
| `kind:restaurant` | `shared-zone-visuals` | 7.15 KiB |
| `zone:bois_vincennes_night_clearing` | `nature-zone-visuals` | 52.09 KiB |
| `zone:catacombes_service_tunnels` | `shared-zone-visuals`, `interiors-zone-visuals` | 18.50 KiB |
| `zone:stalingrad_ticket_court` | `metro-zone-visuals` | 20.30 KiB |
| `zone:zone_marais_gallery_terrasse` | `interiors-zone-visuals` | 11.35 KiB |

Atlas metadata uses `maxPageSize` 2048 x 2048 and `padding` 2. Current atlas
page snapshot:

| Atlas group | Phase | Page PNG | Pair total | Page | Frames |
| --- | --- | ---: | ---: | ---: | ---: |
| `forest` | `zone-entry` | 207.66 KiB | 247.28 KiB | 512 x 414 | 108 |
| `catacombes` | `zone-entry` | 188.71 KiB | 246.42 KiB | 512 x 376 | 160 |
| `metro` | `zone-entry` | 413.32 KiB | 414.30 KiB | 806 x 524 | 2 |
| `ui` | `startup` | 8.02 KiB | 10.36 KiB | 104 x 70 | 6 |
| `vfx` | `startup` | 10.76 KiB | 14.27 KiB | 104 x 104 | 9 |
| `batch1-runtime-decor` | `zone-entry` | 34.76 KiB | 37.15 KiB | 234 x 150 | 6 |
| `batch1-path-candidates` | `transition-prefetch` | 489.96 KiB | 491.67 KiB | 1002 x 500 | 4 |
| `batch2-runtime-decor` | `zone-entry` | 26.65 KiB | 30.45 KiB | 228 x 117 | 10 |

Largest atlas page: `batch1-path-candidates` at 489.96 KiB, below the 512 KiB
page limit.

## Frame Rate

With `?debug=1` or `?e2e=1`, the game publishes
`window.__PARIS_PIGEON_DEBUG__.performance.frameRate`.

Acceptance target after scene settle:

- average FPS >= 50 over latest 120 frames
- minimum rolling FPS >= 30 over latest 120 frames
- viewport: 960 x 540 game canvas

Debug fields: `averageFps`, `minimumFps`, `sampledFrames`, `windowMs`.

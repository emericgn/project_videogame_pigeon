# 0019. Scalable Visual Performance Budgets

Status: Accepted
Date: 2026-06-23

## Context

P8.8 needs richer Paris zone art without blindly raising startup cost. ADR
`0006` created a production budget checker, but its broad runtime payload and
runtime asset limits did not distinguish first-load files from lazy-loaded zone
chunks, visual asset packs, atlas pages, source maps, or total runtime
art/content.

The game now has data-driven visual asset packs in
`assets/atlases/paris_paper_cutout/runtime-packs.json` and atlas runtime
metadata in `assets/atlases/paris_paper_cutout/atlas-groups.json`. The budget
model must let city, metro, nature, interiors, UI, and shared assets grow in
reviewable packs while preserving the first-play load target.

## Decision

Supersede ADR `0006` for numeric production budget structure. Keep
`scripts/check-performance-budgets.mjs` and `npm run performance:budgets` as
the dependency-free validation path, but enforce and report the P8.8 model:

- first-load files separately from lazy-loaded chunks
- visual asset pack totals from
  `assets/atlases/paris_paper_cutout/runtime-packs.json`
- per-zone/theme totals grouped by `budgetGroup`, `zoneKinds`, and `zoneIds`
- atlas page summaries and largest atlas page limits from atlas metadata
- source maps tracked separately from runtime payload
- total runtime art/content tracked independently from `dist/` source maps
- unchanged browser-visible FPS target from ADR `0006`

Accepted numeric limits:

| Budget | Limit |
| --- | ---: |
| First-load payload | 2 MiB |
| Largest first-load file | 1.6 MiB |
| First-load requests | 12 files |
| Estimated first load | 3.5 seconds |
| Source maps | 12 MiB |
| Total `dist/` output | 16 MiB |
| Total runtime art/content | 8 MiB |
| Largest atlas page PNG | 512 KiB |
| Normal zone/theme visual pack | 512 KiB |

Load phases:

- `startup`: allowed in first-load classification.
- `zone-entry`: lazy-loaded for the active zone/theme path.
- `transition-prefetch`: lazy or optional prefetch, not required for first
  playable load.

Normal non-startup, non-optional zone/theme packs must stay within 512 KiB
before audio. Hero-scene or unusually dense pack exceptions need explicit
ADR/docs review instead of silent budget creep.

Frame-rate acceptance is unchanged: after scene settle at the 960 x 540 game
viewport, debug/e2e state must show at least 50 average FPS and 30 minimum
rolling FPS over the latest 120 frames.

## Consequences

- Richer visual packs can ship without increasing first-load payload by
  default.
- Startup, zone-entry, shared, optional, and prefetch assets are visible in the
  same performance report.
- Source maps remain enabled and bounded, but do not hide runtime payload
  regressions.
- Atlas pages get their own 512 KiB PNG guard even when a pack total is still
  small.
- Future audio/ambience budgets should extend this model instead of merging
  audio into first-load or visual pack limits.

## Alternatives

- Raise ADR `0006` runtime payload limits only: rejected because it would allow
  richer art to regress first-load cost.
- Add a browser tracing dependency now: rejected because the deterministic Node
  checker already covers P8.8 budget shape.
- Enforce only atlas page size: rejected because direct sprites, lazy chunks,
  source maps, and total runtime art/content would remain unbounded.

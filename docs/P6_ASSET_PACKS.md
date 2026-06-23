# P6 Asset Packs

This document explains the implemented P6.22 and P6.23 draft asset tasks. These
packs are generated-original repository drafts. They are safe to review and
iterate on, but they are now fallback material behind the curated external
artist packs documented in `docs/EXTERNAL_ASSET_IMPORTS.md`. They are not
approved for gameplay unless owner review sets `approved_for_project_use` to
`true` for selected processed files. A future commercial release also requires
`approved_for_commercial_use`.

## P6.22 Player Pose Coverage

P6.22 fills the remaining required player pose coverage after the approved idle,
run, and sword-attack assets. The task creates reusable pigeon action sheets
with the same visual language, stable pivots, transparent PNG output, and
manifest provenance.

Created processed files:

| Asset | Frames | Frame size | Processed file |
| --- | ---: | --- | --- |
| Interact | 4 | 48 x 64 px | `assets/processed/characters/player-interact-48x64-sheet.png` |
| Peck | 4 | 48 x 64 px | `assets/processed/characters/player-peck-48x64-sheet.png` |
| Carry | 6 | 48 x 64 px | `assets/processed/characters/player-carry-48x64-sheet.png` |
| Success | 4 | 48 x 64 px | `assets/processed/characters/player-success-48x64-sheet.png` |
| Hurt/fail | 4 | 48 x 64 px | `assets/processed/characters/player-hurt-fail-48x64-sheet.png` |
| Death/faint | 5 | 48 x 64 px | `assets/processed/characters/player-death-48x64-sheet.png` |

Source records:

- `assets/source/generated/player-pose-coverage-p6-22-source.png`
- `assets/source/generated/player-pose-coverage-p6-22-source.json`

Frame contract:

- Frames are ordered left-to-right.
- Use 48 x 64 px frame rectangles.
- Use normalized pivot `(0.5, 0.76)`.
- Use approximate pixel pivot `(24, 49)`.
- Keep collision and interaction shapes authored separately from pixels.

Approval status:

- `source_type`: `generated`
- `license`: `project-owned-generated-original`
- `approved_for_project_use`: `false`
- `approved_for_commercial_use`: `false`
- Runtime wiring: none
- Attribution required: no

The optional dash/roll pose was intentionally not generated. Add it only after a
movement or combat spec confirms that the game needs that action.

## P6.23 Per-Setting Quest Packs

P6.23 turns the earlier broad quest-bible coverage sheets into one separated
draft pack per quest setting. Each pack gives future agents a predictable folder
and naming contract for tiles, layered backgrounds, blockers, social obstacles,
quest objects, VFX, and UI icons.

Settings covered:

- `bois-de-vincennes-free-party`
- `catacombes-bass-below`
- `cafe-marais-gallery-gaze`
- `river-quais-fanfare-signal`
- `street-terrasses-table-republic`
- `stalingrad-crumb-constitution`
- `ratp-controller-checkpoint`
- `republique-president-strike`

Each setting contains these processed files:

| Category | File pattern |
| --- | --- |
| Tiles | `assets/processed/tilesets/<setting-id>-tileset-32x32.png` |
| Props | `assets/processed/props/<setting-id>-props-64x64-sheet.png` |
| Far background | `assets/processed/backgrounds/<setting-id>-background-far-960x270.png` |
| Mid background | `assets/processed/backgrounds/<setting-id>-background-mid-960x270.png` |
| Foreground layer | `assets/processed/backgrounds/<setting-id>-foreground-layer-960x270.png` |
| Blockers | `assets/processed/props/<setting-id>-blockers-64x64-sheet.png` |
| Social obstacles | `assets/processed/enemies/<setting-id>-social-obstacles-32x48-sheet.png` |
| Quest objects | `assets/processed/puzzles/<setting-id>-quest-objects-64x64-sheet.png` |
| Quest VFX | `assets/processed/vfx/<setting-id>-quest-vfx-32x32-sheet.png` |
| Quest UI icons | `assets/processed/ui/<setting-id>-quest-icons-32x32-sheet.png` |

Source records:

- `assets/source/generated/p6-23/source-index.json`
- `assets/source/generated/p6-23/<setting-id>/source.json`
- `assets/source/generated/p6-23/<setting-id>/source-preview.png`

Planned atlas groups per setting:

- `assets/atlases/quest-bible/<setting-id>/<setting-id>-environment-atlas.png`
- `assets/atlases/quest-bible/<setting-id>/<setting-id>-environment-atlas.json`
- `assets/atlases/quest-bible/<setting-id>/<setting-id>-social-atlas.png`
- `assets/atlases/quest-bible/<setting-id>/<setting-id>-social-atlas.json`
- `assets/atlases/quest-bible/<setting-id>/<setting-id>-feedback-ui-atlas.png`
- `assets/atlases/quest-bible/<setting-id>/<setting-id>-feedback-ui-atlas.json`

Performance contract:

- Keep each runtime-approved setting pack lazy-loaded by setting.
- Keep approved per-setting visual budgets near 256 KiB before audio.
- Keep atlas pages at or below 2048 x 2048 px.
- Prefer atlases over hundreds of independent sprite texture swaps.
- Keep background layers biome-specific and load them only when needed.

Approval status:

- `source_type`: `generated`
- `license`: `project-owned-generated-original`
- `approved_for_project_use`: `false`
- `approved_for_commercial_use`: `false`
- Runtime wiring: none
- Attribution required: no

## Next Task Boundary

The next approval gate should review curated external assets first, then use
these generated P6.22 and P6.23 files only for gaps that the external packs do
not cover. For any selected fallback file, update manifest approval only for the
target scope, build or update atlas records, wire approved assets into visual
themes, and add browser smoke coverage. Do not import these draft assets into
gameplay before that approval step.

# P6 Asset Packs

This document explains the historical P6.22 and P6.23 generated draft asset
tasks. These generated drafts were removed from the asset tree: their processed
PNGs, raw generated source records, and manifest entries were removed. Source
external replacements from `docs/EXTERNAL_ASSET_WANTED_LIST.md` instead of
restoring these generated drafts.

Exception: the recovered `polished-player-adventurer` generated sheet was
explicitly owner-approved on 2026-06-23 for this non-commercial project and is
now tracked under `assets/source/generated/polished-player-adventurer/`. Its
idle/run crops are wired as main player art, and its sword pose is used for the
game icon. It is not approved for commercial release.

## P6.22 Player Pose Coverage

P6.22 attempted to fill the remaining player pose coverage with reusable pigeon
action sheets. Those generated processed sheets were removed and should not be
restored for gameplay.

The current player replacement is not the removed P6.22 coverage set. It is a
separate recovered and owner-approved source sheet with new processed asset IDs:
`player-polished-pigeon-idle-256x256`,
`player-polished-pigeon-run-256x256-sheet`, and
`player-polished-pigeon-sword-384x288-sheet`.

Removed processed files:

| Asset | Frames | Frame size | Processed file |
| --- | ---: | --- | --- |
| Interact | 4 | 48 x 64 px | `assets/processed/characters/player-interact-48x64-sheet.png` |
| Peck | 4 | 48 x 64 px | `assets/processed/characters/player-peck-48x64-sheet.png` |
| Carry | 6 | 48 x 64 px | `assets/processed/characters/player-carry-48x64-sheet.png` |
| Success | 4 | 48 x 64 px | `assets/processed/characters/player-success-48x64-sheet.png` |
| Hurt/fail | 4 | 48 x 64 px | `assets/processed/characters/player-hurt-fail-48x64-sheet.png` |
| Death/faint | 5 | 48 x 64 px | `assets/processed/characters/player-death-48x64-sheet.png` |

Source records were removed with the generated processed files.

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

Each setting previously contained these removed processed file patterns:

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

Source records were removed with the generated processed files.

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

The next approval gate should review and import external assets first. Do not
restore the removed generated files unless the project owner explicitly reverses
the external-only direction in a future ADR or TODO item. Any replacement must
enter through `assets/source/external`,
`assets/processed`, manifest approval, atlas metadata when needed, visual-theme
wiring, and browser smoke coverage.

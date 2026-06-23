# Asset Pipeline

Status: Draft
Date: 2026-06-22

Reusable art workflow for characters, NPCs, enemies, tilesets, backgrounds,
props, puzzles, UI, icons, VFX, generated art, concept art, external art, and
references.

Protect three requirements:

- Art stays legal, traceable, and replaceable.
- Runtime loads validated game-ready assets, not raw sources.
- Visual themes stay data-driven; story, quests, equipment, UI, audio, and
  runtime code must not hard-code asset paths.

## Source Priority

1. Existing approved project assets listed in
   `assets/licenses/asset_manifest.json` with `approved_for_project_use: true`.
   Prefer references/atlas entries over duplicates.
2. Approved external assets after checking primary source, creator, license,
   project-use rights, commercial rights when relevant, redistribution,
   modification, and attribution. Owner-approved non-commercial packs are for
   this project only and must be recorded. Search previews, mirrors, scraped
   sheets, and unclear marketplace listings are insufficient.
3. Generated-original assets only when approved/external assets do not fit.
   Prompts must describe this project, not copied characters, logos, layouts, or
   named protected game styles.
4. Placeholders only to unblock planning/prototypes. They need manifest records,
   replacement plans, and explicit placeholder status; gameplay wiring stays
   blocked unless a future decision accepts a reviewed exception.

## Repository Layout

ADR `0009` owns layout:

```text
assets/
  source/{concept,external,generated,references}/
  processed/{backgrounds,characters,enemies,props,puzzles,tilesets,ui,vfx}/
  atlases/
  licenses/{ATTRIBUTION.md,asset_manifest.json}
```

- `assets/source/`: raw originals, generated outputs, references, licenses,
  receipts, prompts, and working files. Never load these in Phaser.
- `assets/processed/`: cropped/normalized/optimized game-ready images.
- `assets/atlases/`: packed atlas images and metadata from approved processed
  assets.
- `assets/licenses/asset_manifest.json`: machine-readable approval gate.
- `assets/licenses/ATTRIBUTION.md`: attribution and extra traceability.

Keep raw and processed files separate even when the raw file is already PNG.

## Naming

- Stable lowercase IDs follow `resourceId`:
  `^[a-z][a-z0-9]*(?:[._/-][a-z0-9]+)*$`.
- Paths follow `assetPath`: relative, no leading slash, no `..`, no spaces, no
  absolute local paths.
- Prefer descriptive kebab-case, e.g. `pigeon-idle-sheet.png`,
  `terrace-chair-red.png`, `metro-ticket-spark-vfx.png`.
- Keep referenced IDs stable; use a new ID or documented migration for renames.

## License Manifest

Every processed file and atlas output needs a manifest entry before gameplay or
visual-theme wiring.

Required asset fields:

- `id`
- `category`: `characters`, `enemies`, `tilesets`, `backgrounds`, `props`,
  `puzzles`, `ui`, or `vfx`
- `file`: processed path under `assets/processed/`
- `source_type`: `existing-project`, `external`, `generated`, or `placeholder`
- `source_file`: raw source under `assets/source/`, when applicable
- `source_url`: primary source URL for external assets
- `author`
- `license`
- `requires_attribution`
- `approved_for_project_use`: non-commercial project gate
- `project_use_scope`: `commercial`, `non-commercial`, or empty
- `approved_for_commercial_use`
- `owner_approval_reference`
- `license_verified_from`
- `modified`
- `modifications`
- `notes`

Example:

```json
{
    "id": "bois-de-vincennes-forest-tileset-32x32",
    "category": "tilesets",
    "file": "assets/processed/tilesets/bois-de-vincennes-forest-tileset-32x32.png",
    "source_type": "external",
    "source_file": "assets/source/external/kipperfalcon-forest-isometric-pack-free/bois-de-vincennes-forest-tileset-32x32-source.png",
    "source_url": "",
    "author": "KipperFalcon",
    "license": "KipperFalcon README: CC0 1.0 Universal label; commercial and non-commercial project use and modification allowed; standalone redistribution/repackaging forbidden.",
    "requires_attribution": false,
    "approved_for_project_use": true,
    "project_use_scope": "non-commercial",
    "approved_for_commercial_use": false,
    "owner_approval_reference": "Project owner confirmation in Codex thread on 2026-06-23.",
    "license_verified_from": "Embedded README.txt in owner-provided archive.",
    "modified": false,
    "modifications": "Pixels copied unchanged from selected external source PNG; path and filename normalized for project conventions.",
    "notes": "Bois de Vincennes forest ground and edge tiles. Owner-approved for this non-commercial project."
}
```

Generated-original assets use `source_type: "generated"` and
`license: "project-owned-generated-original"` unless the owner says otherwise.

## Import And Generation

Before external import:

1. Confirm need/category and search existing approved assets.
2. Inspect primary source, not preview/mirror.
3. Reject unclear terms, no-derivatives, share-alike, GPL-style obligations,
   fan art, ripped sprites, protected logos/characters, and trademarked
   layouts. Accept non-commercial terms only with recorded owner approval and
   `approved_for_commercial_use: false`.
4. Save untouched source and license evidence under
   `assets/source/external/<source-id>/`.
5. Add/update manifest and `ATTRIBUTION.md` when needed.
6. Process a separate copy into `assets/processed/`.

Do not run downloaded tools, install scripts, or opaque processors. New tools
or dependencies must follow `AGENTS.md` and ADR `0003`.

For generated-original art:

1. Brief asset ID, category, dimensions, animation, zone/UI use, palette, and
   mobile readability.
2. Prompt for original project art; avoid protected games, characters, logos,
   layouts, brand names, and copied styles.
3. Store outputs, prompt notes, tool/model, date, seed, and review notes under
   `assets/source/generated/<asset-id>/`.
4. Review copying risk, pixel density, silhouette, transparency, text, and
   mobile scale.
5. Process approved copies into `assets/processed/`, add manifest/hash, then
   wire through data only after approval.

Generated art is draft until it passes manifest, attribution, style,
performance, and runtime checks.

## Processing

Process raw art into runtime-ready files without changing raw sources.

General rules:

- Use PNG for pixel sprites, sheets, tilesets, icons, and alpha-heavy art. Use
  WebP only for large opaque backgrounds after browser/mobile testing.
- Preserve transparency, crop unused space while keeping consistent frames, and
  use integer-aligned nearest-neighbor scaling. Default theme uses 16 px tiles
  and 3x virtual pixel size.
- Avoid baked player-facing text; use UI/localization text.
- Keep exits, blockers, pickups, NPCs, quest targets, hazards, shadows,
  highlights, and interaction effects readable at 960 x 540.
- Track size/request impact before adding large images.

Categories:

- Characters/NPCs/equipment: `assets/processed/characters/`
- Enemies: `assets/processed/enemies/`
- Tilesets: `assets/processed/tilesets/`
- Background layers: `assets/processed/backgrounds/`
- Props/quest objects: `assets/processed/props/`
- Puzzle art: `assets/processed/puzzles/`
- UI/icons: `assets/processed/ui/`
- VFX: `assets/processed/vfx/`

Sprite sheets: one logical actor/item/effect/UI element per sheet unless
packing; fixed frame size; reading order; consistent pivots; modest frame
counts. Phaser `load.spritesheet` dimensions must divide cleanly. Atlas frame
names should match stable visual-theme animation IDs.

## Atlases

Use atlases to reduce requests without creating oversized textures.

Rules:

- Build only from project-approved processed assets.
- Store outputs under `assets/atlases/<theme-id>/`.
- Prefer pages at or below `2048x2048` unless smoke tests prove larger safe.
- Add padding/extrusion; group by theme, zone, or load boundary.
- Keep frame keys stable and reference IDs, not temporary generated names.
- Regenerate/check with:

  ```sh
  npm run assets:atlas:build
  npm run assets:atlas:check
  npm run assets:validate:atlases
  ```

- Update atlas image/metadata hashes after regeneration.

ADR `0013` accepts the dependency-free local packer. It reads
`assets/atlases/paris_paper_cutout/atlas-groups.json`, including top-level
`padding`, and emits one packed PNG plus Phaser TexturePacker JSON Hash metadata
per group under `assets/atlases/paris_paper_cutout/`. Frames are unrotated,
untrimmed, separated by transparent RGBA padding, and byte-stable across Node
and zlib versions; pages with 256 or fewer RGBA colors may be indexed PNGs.

Generated frame keys:

- image assets: `<assetId>`
- sheet/tileset frames: `<assetId>/frame-0000`,
  `<assetId>/frame-0001`, and so on

Generated atlas metadata belongs in top-level `atlases[]`, not processed
`assets[]`. Each entry records paths, sha256 hashes, approval scope,
project-only member IDs, source files, and frame keys. For P6.9, `scope` is
`project`; `approved_for_project_use` is true only when every member is
project-approved; `approved_for_commercial_use` is true only when every member
is commercially approved; `project_use_only_asset_ids` lists project-approved
non-commercial members.

Validate with:

```sh
node scripts/assets/validate_assets.js --scope=project --require-atlases
npm run assets:validate:atlases
```

P6.9.4 switches the default visual theme's commercial-ready `ui` group to
`this.load.atlas`; sprite entries keep direct PNG URLs as fallback metadata, and
e2e debug state exposes `visualAtlases[]` plus per-asset atlas load sources.

Current `paris_paper_cutout` groups blocked from future commercial release:
`forest`, `catacombes`, `metro`, `batch1-runtime-decor`, and
`batch1-path-candidates`. Exact replacement/reverification IDs live in each
atlas entry's `project_use_only_asset_ids`.

## License Gate

An asset is ready for gameplay only when:

- it has a manifest entry
- `file` points to a processed path or atlas manifest entry points to an atlas
  path
- `approved_for_project_use` is `true` for this non-commercial project
- `approved_for_commercial_use` is `true` for commercial release targets
- attribution requirements are in manifest and `ATTRIBUTION.md`
- generated notes exist when `source_type` is `generated`
- placeholders are unwired or have an accepted owner exception/replacement plan
- art fits direction, readability, accessibility, and performance constraints

Run `scripts/assets/` validation before gameplay wiring when available; until
then, do manual checks and document them in PR notes.

## Runtime Import Rules

Runtime import follows ADR `0001`, ADR `0006`, and ADR `0009`:

- Phaser loading belongs in runtime/scene integration. Content, quests,
  equipment, and story data reference stable IDs.
- Visual themes own sprite, tileset, animation, UI skin, palette, variant, and
  effect IDs.
- Gameplay must not load from `assets/source/`, unapproved assets,
  unclear-license assets, placeholder assets, remote art URLs, or absolute
  local paths.
- Runtime paths are same-origin served paths or Vite-managed imported asset
  URLs; `source.path` values are relative to visual theme `assetRoot`.
- Texture keys derive from stable asset IDs.
- Use `this.load.image`, `this.load.spritesheet`, or `this.load.atlas` by
  processed asset type.
- Keep `pixelArt: true`; do not enable smoothing/mipmaps for pixel sprites.
- Keep sprite/atlas sizes mobile-safe and optional zone art split by load
  boundary when possible.
- Stay inside budgets for runtime assets, largest file, request count,
  estimated load, and FPS.
- Test important art at 960 x 540 and narrow/mobile scaling.

Any copy/packing step into a Vite-served runtime folder must preserve manifest
IDs, hashes, approval, and attribution.

## Placeholder Replacement

Placeholders need:

- `source_type: "placeholder"`
- both approval flags `false` unless a future decision accepts a reviewed
  gameplay exception
- `replacement.required: true`
- intended final asset ID, owning feature, and reason
- `ATTRIBUTION.md` note that no external attribution applies
- PR notes listing visibility and replacement plan

Replacement flow: add final source, process final runtime file, update manifest
and hashes, update visual-theme references, regenerate atlases if needed, mark
placeholder replaced or remove only when no manifest/theme/test/doc reference
needs it, then validate and capture screenshots for visible changes.

## PR Review Checklist

Before gameplay/theme wiring, confirm:

- existing approved assets checked first
- external assets verified from primary source or owner non-commercial approval
- generated assets include prompt/tool/model/date metadata
- raw files only in `assets/source/`; runtime files in `assets/processed/` or
  `assets/atlases/`
- manifest has license, rights, attribution, hashes, and review status
- attribution updated when required
- sheets/atlases have stable dimensions, frame keys, and IDs
- Phaser paths are relative to `assetRoot` and load only approved files
- pixel art is sharp, readable, performant, and mobile-safe
- placeholders are blocked from gameplay or have accepted exception plus plan
- validation commands or manual notes are in the PR

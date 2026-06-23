# Asset Pipeline

Status: Draft
Date: 2026-06-22

## Purpose

This document defines the reusable art asset workflow for the Paris pigeon
browser game. It applies to character sprites, NPCs, enemies, tilesets,
backgrounds, props, puzzles, UI art, icons, VFX, generated art, concept art,
external art, and references.

The pipeline protects three project requirements:

- Art stays legal, traceable, and replaceable.
- Runtime code loads validated game-ready assets, not raw source material.
- Visual themes remain data-driven so story, quests, equipment, UI, audio, and
  runtime code can change without rewriting asset paths.

## Source Priority

Create or import assets in this order.

1. Existing approved project assets first.
   Reuse assets already listed in `assets/licenses/asset_manifest.json` when
   they match the art brief, have `approved_for_project_use: true`, and are
   already processed for the intended runtime use. Prefer adding a new manifest
   reference or atlas entry over duplicating a similar file.
2. Approved external assets second.
   Use external art only after checking the primary source, creator, license,
   project-use rights, commercial-release rights when relevant,
   redistribution restrictions, modification rights, and attribution
   requirements. Owner-approved non-commercial packs may be used for this
   project only when the approval is recorded in the manifest. Search result
   previews, fan mirrors, scraped sprite sheets, and unclear marketplace
   listings are not enough.
3. Generated-original assets third.
   Generate original art only when existing and external approved assets do not
   cover the need. Prompts must describe this game's own subject, mood, and
   constraints; they must not request copied characters, logos, layouts, or a
   named protected game style.
4. Placeholders only when needed.
   Use placeholders only to unblock art planning or local prototypes. They
   still need manifest records, a replacement plan, and explicit placeholder
   status. Gameplay wiring must not depend on placeholders unless a future
   project decision explicitly allows a reviewed placeholder exception.

## Repository Layout

ADR `0009` owns the repository-level asset structure:

```text
assets/
  source/
    concept/
    external/
    generated/
    references/
  processed/
    backgrounds/
    characters/
    enemies/
    props/
    puzzles/
    tilesets/
    ui/
    vfx/
  atlases/
  licenses/
    ATTRIBUTION.md
    asset_manifest.json
```

Use the folders this way:

- `assets/source/` stores raw source material, originals, exports from
  generation tools, references, licenses, receipts, prompts, and unprocessed
  working files. Do not load these files in Phaser.
- `assets/processed/` stores game-ready image files that have been cropped,
  normalized, optimized, and reviewed for the visual theme.
- `assets/atlases/` stores packed atlas images and metadata generated from
  approved processed assets.
- `assets/licenses/asset_manifest.json` is the machine-readable approval gate.
- `assets/licenses/ATTRIBUTION.md` records human-readable attribution for
  assets that require it or benefit from extra traceability.

Keep source files and processed files separate even when the source is already a
PNG. Raw provenance is not a runtime asset.

## Naming Rules

- Use stable lowercase IDs that match the `resourceId` contract:
  `^[a-z][a-z0-9]*(?:[._/-][a-z0-9]+)*$`.
- Use safe relative file paths that match the `assetPath` contract: no leading
  slash, no `..`, no spaces, and no absolute local paths.
- Prefer descriptive kebab-case file names, such as
  `pigeon-idle-sheet.png`, `terrace-chair-red.png`, or
  `metro-ticket-spark-vfx.png`.
- Keep file names stable once content, saves, tests, or visual theme manifests
  reference their IDs. Replace by adding a new asset ID or documenting a
  migration when a rename would break references.

## License Manifest

Every processed file and atlas output must have an entry in
`assets/licenses/asset_manifest.json` before any gameplay or visual theme wiring
depends on it.

Required fields for each asset entry:

- `id`: unique asset ID.
- `category`: `characters`, `enemies`, `tilesets`, `backgrounds`, `props`,
  `puzzles`, `ui`, or `vfx`.
- `file`: processed game-ready path under `assets/processed/`.
- `source_type`: `existing-project`, `external`, `generated`, or
  `placeholder`.
- `source_file`: raw source path under `assets/source/`, when applicable.
- `source_url`: primary source URL for external assets.
- `author`: person, organization, project owner, or generation tool.
- `license`: exact license or project-owned status.
- `requires_attribution`: boolean.
- `approved_for_project_use`: boolean. This gates this non-commercial project.
- `project_use_scope`: `commercial`, `non-commercial`, or empty when not
  approved for project use.
- `approved_for_commercial_use`: boolean.
- `owner_approval_reference`: short note when project approval comes from the
  project owner rather than a public source page.
- `license_verified_from`: embedded license file, source URL, receipt, or other
  review evidence.
- `modified`: boolean.
- `modifications`: concise description of cropping, palette edits, resizing,
  cleanup, animation slicing, alpha cleanup, or atlas packing.
- `notes`: review, hash, replacement, generation prompt, and remaining-risk
  notes.

Example entry:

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
`license: "project-owned-generated-original"` unless the project owner says
otherwise. Extra review metadata may be included inside `notes`, but do not
replace the required fields above.

## Import Workflow

Use this checklist before adding external source files:

1. Confirm the asset need and target category.
2. Search existing approved project assets first.
3. Inspect the external asset at its primary source, not a preview or mirror.
4. Reject assets with unclear terms, no-derivatives terms, share-alike
   obligations, GPL-style obligations, fan-art uncertainty, ripped sprites,
   protected logos, recognizable characters, or trademarked layouts. Accept
   non-commercial terms only when the project owner has explicitly approved
   this non-commercial scope and the manifest marks the asset as not approved
   for commercial release.
5. Save the untouched original under `assets/source/external/<source-id>/`.
6. Save license text, purchase receipts, source URLs, and author notes beside
   the raw source or in the manifest.
7. Create or update the manifest entry with the license, attribution, project
   approval, commercial approval, source evidence, and owner approval reference
   when needed.
8. Process a separate copy into `assets/processed/`.
9. Update `ATTRIBUTION.md` when attribution is required or useful for review.

Do not run downloaded tools, install scripts, or opaque asset processors while
importing art. If processing requires a new tool or dependency, follow the
dependency and security rules in `AGENTS.md` and ADR `0003` before using it.

## Generation Workflow

Use generated-original assets only after the existing/external checks fail.

1. Write a brief with the asset ID, category, dimensions, intended animation,
   zone or UI use, palette direction, and mobile readability need.
2. Prompt for original art belonging to this project. Avoid named protected
   games, protected characters, logos, exact UI layouts, brand names, and
   prompts that ask for a copied style.
3. Store raw outputs, prompt notes, tool/model name, date, seed, and review notes
   under `assets/source/generated/<asset-id>/`.
4. Review the output for obvious third-party copying risk, inconsistent pixel
   density, unreadable silhouettes, bad transparency, unwanted text, and mobile
   scale problems.
5. Process the approved candidate into `assets/processed/`.
6. Mark `source_type` as `generated` and `license` as
   `project-owned-generated-original` unless the project owner specifies a
   different status.
7. Add the manifest entry and hash before using the file in a visual theme.

Generated art is draft material until it passes the same manifest, attribution,
style, performance, and runtime import checks as every other asset.

## Processing Workflow

Process raw art into runtime-ready files without modifying the raw source.

General rules:

- Preserve transparent backgrounds for sprites, props, icons, and VFX.
- Use PNG for pixel sprites, sprite sheets, tilesets, UI icons, and alpha-heavy
  art. Use WebP only for large opaque backgrounds after browser/mobile testing.
- Crop unused transparent space while preserving consistent frame dimensions.
- Keep scale integer-aligned and pixel-grid consistent with the active visual
  theme. The current default theme uses a 16 pixel tile size and a 3x virtual
  pixel size.
- Avoid baked text in art unless the text is decorative and not needed for
  localization or accessibility.
- Separate interactive silhouettes from background detail so players can read
  exits, blockers, pickups, NPCs, quest targets, and hazards at the 960 x 540
  game viewport.
- Keep shadows, highlights, outlines, and interaction effects visually
  consistent with the active visual theme.
- Track file size and request-count impact before adding large images.

Category rules:

- Characters, NPCs, enemies, and player equipment go under
  `assets/processed/characters/` or `assets/processed/enemies/` as appropriate.
- Tilesets go under `assets/processed/tilesets/` with fixed tile dimensions and
  documented columns.
- Backgrounds go under `assets/processed/backgrounds/` and should be split into
  parallax layers when that improves mobile memory or loading.
- Props and quest objects go under `assets/processed/props/` unless they are
  puzzle-specific.
- Puzzle art goes under `assets/processed/puzzles/`.
- UI art and icons go under `assets/processed/ui/`; keep UI text rendered by the
  UI/localization layer whenever possible.
- VFX frames go under `assets/processed/vfx/`; keep loops short and readable.

## Sprite Sheets

Sprite sheets must be deterministic and easy to validate:

- Use one logical actor, item, effect, or UI element per sheet unless packing
  into an atlas.
- Use a fixed frame width and height for each sheet.
- Put frames in reading order, left to right and top to bottom.
- Record frame rectangles in the visual theme `animations[].frames[].rect`
  entries or in atlas metadata.
- Record `frameRate`, `loop`, and frame-specific duration when timing matters.
- Keep pivots consistent across frames so the actor does not drift.
- Add transparent padding only when needed for movement arcs, equipment, or VFX.
- Avoid excessive frame counts. Prefer strong readable poses over large sheets
  that hurt load time and memory.

For Phaser `load.spritesheet`, the processed file must have frame dimensions
that divide cleanly according to the loader config. For atlas-based animation,
frame names must be stable and should match the visual theme animation IDs.

## Atlases

Use atlases to reduce request count and keep mobile loading predictable, but do
not pack everything into one oversized texture.

Atlas rules:

- Build atlases only from project-approved processed assets.
- Store atlas image and metadata under `assets/atlases/<theme-id>/`.
- Keep atlas page dimensions mobile-safe. Prefer pages at or below
  `2048x2048` unless a browser smoke test proves larger pages are safe.
- Add padding or extrusion between frames to prevent texture bleeding.
- Group by theme, zone, or scene load boundary, such as `city-props`,
  `metro-ui`, or `pigeon-player`.
- Keep atlas frame keys stable. Runtime code and visual theme manifests should
  reference IDs, not generated temporary names.
- Regenerate atlases with `npm run assets:atlas:build` and check committed
  outputs with `npm run assets:atlas:check`. Do not add a new atlas tool
  without dependency review.
- Update the manifest hashes for both atlas image and metadata after every
  regeneration.

Atlases are runtime outputs, but they do not replace raw or processed source
records. The manifest must preserve the source-to-processed-to-atlas chain.

ADR `0013` accepts a dependency-free local atlas packer for P6.9. The builder
uses `assets/atlases/paris_paper_cutout/atlas-groups.json` as its input,
including the top-level `padding` value, and emits one packed PNG plus one
Phaser TexturePacker JSON Hash metadata file per atlas group under
`assets/atlases/paris_paper_cutout/`. Frames are unrotated, untrimmed, and
separated by transparent RGBA padding. The generated PNG writer uses stored
zlib blocks instead of platform-dependent compression so atlas image hashes stay
byte-stable across Node and zlib versions; pages with 256 or fewer RGBA colors
are emitted as indexed PNGs to keep runtime atlas payloads small.

Generated atlas frame keys must remain stable:

- image assets use `<assetId>`
- sheet and tileset frames use `<assetId>/frame-0000`,
  `<assetId>/frame-0001`, and so on

Generated atlas metadata belongs in a top-level `atlases[]` manifest array, not
in the processed-asset `assets[]` list. Each entry records the atlas image and
metadata paths, sha256 hashes, approval scope, project-only member IDs, and the
source processed files plus frame keys contributed by each member. For P6.9,
atlas `scope` is `project`; `approved_for_project_use` is true only when every
member is project-approved; `approved_for_commercial_use` is true only when
every member is commercially approved; and `project_use_only_asset_ids` lists
member IDs that are project-approved but not commercial-approved.

Validate committed atlas outputs with
`node scripts/assets/validate_assets.js --scope=project --require-atlases` or
`npm run assets:validate:atlases`. Validation checks atlas file hashes,
member-to-frame traceability, source PNG divisibility, page bounds, and the
project-only commercial replacement list. P6.9.4 switches the default visual
theme's commercial-ready `ui` group to `this.load.atlas`; sprite entries keep
their direct PNG runtime URLs as fallback metadata, and e2e debug state exposes
both `visualAtlases[]` and per-asset atlas load sources.

### Commercial Replacement List For Current Atlases

The current `paris_paper_cutout` atlas groups that are blocked from a future
commercial release are `forest`, `catacombes`, `metro`,
`batch1-runtime-decor`, and `batch1-path-candidates`. Their exact replacement
or rights-reverification asset IDs are tracked in
`assets/licenses/asset_manifest.json` under each atlas entry's
`project_use_only_asset_ids`. A commercial build must reverify rights, replace
those member assets, or exclude the affected atlas group.

## License Validation Gate

An asset is ready for gameplay wiring only when all of these are true:

- It has a manifest entry.
- Its `file` points to a processed path or an atlas manifest entry points to
  an atlas path.
- `approved_for_project_use` is `true` for this non-commercial project.
- `approved_for_commercial_use` is `true` only when the target is a future
  commercial release.
- Attribution requirements are recorded in both the manifest and
  `ATTRIBUTION.md`.
- Generated-original notes are present when `source_type` is `generated`.
- Placeholder entries either remain unwired or have an explicit replacement
  exception accepted by the project owner.
- The asset fits the active art direction, readability, accessibility, and
  performance constraints.

When `scripts/assets/` validation commands exist, run them before gameplay
wiring. Until those commands exist, perform the checks manually and document the
manual validation in the PR notes.

## Phaser And Browser-Mobile Import Rules

Runtime import rules follow ADR `0001`, ADR `0006`, and ADR `0009`.

- Phaser-specific loading belongs in runtime or scene integration code. Content
  packs, quests, equipment, and story data reference stable IDs only.
- Visual theme manifests own sprite, tileset, animation, UI skin, palette,
  variant, and effect IDs.
- Gameplay code must not load from `assets/source/`.
- Gameplay code must not load unapproved, unclear-license, or placeholder
  assets.
- Runtime paths must be same-origin served paths or Vite-managed imported asset
  URLs. Do not load remote art URLs at runtime.
- Keep `source.path` values relative to the visual theme `assetRoot`; never use
  absolute local file paths.
- Use Phaser texture keys derived from stable asset IDs, not temporary file
  names.
- Use `this.load.image`, `this.load.spritesheet`, or `this.load.atlas` according
  to the processed asset type.
- Keep pixel art sharp. The game config already sets `pixelArt: true`; do not
  enable smoothing or mipmaps for pixel sprites.
- Keep sprite and atlas sizes mobile-safe. Split optional zone art so only the
  current zone or theme slice loads when possible.
- Stay inside performance budgets: runtime assets, largest runtime file, request
  count, estimated load time, and frame-rate targets must remain reviewable.
- Test important art at the 960 x 540 viewport and on narrow/mobile viewport
  scaling. Silhouettes, interactables, UI icons, and quest feedback must remain
  readable.
- Avoid baking localization text into textures. Use DOM or Phaser text systems
  with localization data for player-facing words.

If the project adds a copy or packing step that moves approved assets into a
Vite-served runtime folder, that step must preserve manifest IDs, hashes,
license approval, and attribution records.

## Placeholder Replacement

Every placeholder must have a replacement plan before it is committed:

- Manifest `source_type` is `placeholder`.
- Manifest `approved_for_project_use` and `approved_for_commercial_use` are
  both `false` unless a future accepted project decision explicitly allows
  reviewed placeholder gameplay usage.
- Manifest `replacement.required` is `true`.
- The record names the intended final asset ID, owning feature, and reason the
  placeholder exists.
- `ATTRIBUTION.md` notes that the placeholder has no external attribution.
- PR notes list where the placeholder is visible and what will replace it.

Replacement workflow:

1. Add the final source file under `assets/source/`.
2. Process the final runtime file under `assets/processed/`.
3. Add or update the final manifest entry with approval and hashes.
4. Update visual theme references from placeholder ID to final asset ID.
5. Regenerate atlases when the placeholder was packed.
6. Mark the placeholder entry as replaced or remove it only when no manifest,
   theme, test, or documentation reference still needs it.
7. Run validation and capture screenshots when the replacement changes visible
   gameplay.

## Review Checklist

Before a PR wires an art asset into gameplay or a visual theme, confirm:

- Existing approved project assets were checked first.
- External assets were verified from primary sources or recorded with a
  project-owner non-commercial approval reference.
- Generated assets include prompt/tool/model/date metadata.
- Raw files live only under `assets/source/`.
- Runtime files live under `assets/processed/` or `assets/atlases/`.
- Manifest entries include license, rights, attribution, hashes, and review
  status.
- Attribution text is updated when required.
- Sprite sheets and atlases have stable dimensions, frame keys, and IDs.
- Phaser paths are relative to `assetRoot` and load only approved files.
- Pixel art remains sharp, readable, and performant on browser-mobile targets.
- Placeholders are blocked from gameplay wiring or have an accepted exception
  and a replacement plan.
- Validation commands or manual validation notes are included in the PR.

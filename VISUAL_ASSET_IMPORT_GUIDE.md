# Visual Asset Import Guide

Use this guide when you want to bring your own visual assets into the game.
The short version is: keep the original files traceable, create separate
game-ready files, record approval in the manifest, validate, and only then wire
approved asset IDs into a visual theme.

This guide is for humans. The detailed source-of-truth rules still live in
`docs/ART_DIRECTION.md`, `docs/PIXEL_ART_RULES.md`,
`docs/ASSET_PIPELINE.md`, ADR `0009`, ADR `0012`, and ADR `0013`.

## What You Should Produce

For each asset or asset pack, produce these files or records:

1. Raw source files under `assets/source/`.
   Use `assets/source/external/<pack-or-source-id>/` for artist packs,
   marketplace downloads, self-made files from another tool, receipts, license
   text, and original exports. Use `assets/source/generated/<asset-id>/` for
   generated-original art, including prompt notes and generation metadata.

2. Game-ready files under `assets/processed/`.
   These are the cropped, normalized, runtime-ready PNG files the game may load.
   Put them in the right category folder: `characters`, `enemies`, `tilesets`,
   `backgrounds`, `props`, `puzzles`, `ui`, or `vfx`.

3. Manifest entries in `assets/licenses/asset_manifest.json`.
   Every processed file needs an entry before gameplay or visual theme wiring
   can reference it. The entry records source, author, license, approval scope,
   attribution, modifications, and review notes.

4. Attribution text in `assets/licenses/ATTRIBUTION.md` when required.
   Add it when the asset license requires attribution or when extra human
   traceability would help review.

5. Optional atlas metadata and generated atlas files.
   If the asset should be packed into the current theme atlas, update
   `assets/atlases/paris_paper_cutout/atlas-groups.json`, then regenerate and
   check atlases with the project scripts.

6. Optional visual-theme wiring.
   Only after the asset is approved for the target scope, reference its stable
   asset ID from the visual theme or content data. Do not hard-code gameplay
   paths to source files.

7. Review evidence when the asset appears in gameplay.
   A PR should say what was imported, where it appears, what validation ran, and
   whether screenshots were captured for desktop and narrow/mobile readability.

## Before You Import

Start with the asset need, not the file. Decide what the asset is for:
player, NPC, prop, puzzle object, tileset, background layer, UI icon, VFX, or
quest feedback. Name the intended zone or UI surface and note whether it affects
gameplay readability.

Check existing approved assets first. Reuse a current manifest asset when it
already fits the need and has `approved_for_project_use: true`.

Reject anything with unclear rights. Do not use ripped sprites, fan art,
copyrighted characters, protected logos, trademarked layouts, search-preview
images without primary license evidence, no-derivatives assets, share-alike
assets, GPL art, or anything whose terms are not clear. Non-commercial assets
are usable only when project-owner or artist approval is recorded and the
manifest keeps `approved_for_commercial_use: false`.

Do not run downloaded tools, install scripts, or opaque processors just because
an asset pack asks you to. If a new tool or dependency is needed, handle that as
a separate dependency/security decision first.

## File And Naming Rules

Use lowercase kebab-case file names. Include frame or cell dimensions when they
are part of the runtime contract:

- `pigeon-idle-32x48.png`
- `pigeon-run-32x48-sheet.png`
- `terrace-chair-red-32x32.png`
- `metro-ticket-spark-32x32-sheet.png`
- `catacombes-wall-tileset-32x32.png`

Keep paths relative and repository-local. Do not use spaces, absolute local
paths, `..`, or remote runtime URLs.

Keep raw and processed files separate. Raw files belong in `assets/source/`.
Game-ready files belong in `assets/processed/` or generated atlas outputs under
`assets/atlases/`. Phaser and visual theme code must not load from
`assets/source/`.

## Game-Ready Art Requirements

Produce crisp pixel art that stays readable in the accepted `960 x 540` game
viewport and on narrow/mobile scaling.

Use transparent PNGs for characters, NPCs, props, puzzle objects, UI icons, and
VFX. Backgrounds may be opaque when they are full layers.

Use these target source sizes unless the existing visual theme says otherwise:

| Asset type | Target size | Notes |
| --- | ---: | --- |
| Base tile | 32 x 32 px | Ground, floor, wall trims, repeatable texture. |
| Player or main NPC | 32 x 48 px or 48 x 64 px | Leave transparent padding for hop, wing, or accessory motion. |
| Small prop or pickup | 16 x 16 px or 32 x 32 px | Add a marker, shadow, or highlight if it is gameplay-critical. |
| Medium prop or puzzle object | 32 x 32 px or 64 x 64 px | Needs inactive, active, completed, and unavailable reads when relevant. |
| UI icon | 16 x 16 px or 32 x 32 px | Must work without baked text. |
| VFX frame | 32 x 32 px or 64 x 64 px | Keep loops short and readable. |
| Dialogue portrait | 48 x 48 px or 64 x 64 px | Use strong expressions and limited frame variants. |

For sprite sheets, use one logical actor, item, or effect per sheet. Frames must
have fixed width and height, read left to right and top to bottom, and divide
cleanly for Phaser spritesheet loading or atlas packing.

For large props above `96 x 96 px`, split the art into separate background,
walk-behind, collision, and foreground pieces when it can overlap the player or
a quest object. The 2.5D depth sorting depends on clear ground-contact points,
not just pretty pixels.

Avoid baked player-facing text in textures. Use localization or UI text systems
for words the player needs to read.

## Manifest Checklist

Every processed asset entry should include these fields:

```json
{
    "id": "terrace-chair-red-32x32",
    "category": "props",
    "file": "assets/processed/props/terrace-chair-red-32x32.png",
    "source_type": "external",
    "source_file": "assets/source/external/example-pack/chair.png",
    "source_url": "https://example.com/source-page",
    "author": "Artist or publisher name",
    "license": "Exact license or approval status",
    "requires_attribution": true,
    "approved_for_project_use": true,
    "project_use_scope": "non-commercial",
    "approved_for_commercial_use": false,
    "owner_approval_reference": "Owner approval note, if used",
    "license_verified_from": "License file, source URL, receipt, or approval note",
    "modified": true,
    "modifications": "Cropped, palette-normalized, alpha cleaned.",
    "notes": "Review notes, hash, known limits, replacement needs."
}
```

Approval means exactly what it says:

- `approved_for_project_use: true` lets this non-commercial game consider the
  asset for runtime or atlas wiring.
- `approved_for_commercial_use: true` is only for a future commercial release
  after commercial rights are verified.
- Project approval does not imply commercial approval.
- Placeholder and unclear-license assets must remain blocked from gameplay.

## Import Workflow

1. Write a short asset brief.
   Include category, intended use, target dimensions, zone or UI surface,
   animation needs, palette notes, and mobile-readability concerns.

2. Verify the source.
   Use the original artist, marketplace, license page, receipt, or recorded
   owner approval. Do not rely on mirrors or search previews.

3. Save the untouched source.
   Put the original files and license evidence under `assets/source/`. Do not
   edit these files in place.

4. Create processed copies.
   Crop, normalize, alpha-clean, slice, or resize copies into
   `assets/processed/<category>/`. Preserve pixel edges and use nearest-neighbor
   scaling.

5. Add or update the manifest.
   Record one manifest entry per processed file. Include source evidence,
   approval flags, attribution requirements, modifications, and notes.

6. Update attribution if needed.
   Add human-readable credit in `assets/licenses/ATTRIBUTION.md` when required
   by the license or useful for review.

7. Validate the asset set.
   Run:

   ```sh
   npm run assets:validate
   ```

8. Pack atlases only when needed.
   If the asset belongs in an atlas group, update the atlas group metadata, then
   run:

   ```sh
   npm run assets:atlas:build
   npm run assets:atlas:check
   npm run assets:validate:atlases
   ```

9. Wire approved IDs through data.
   Add visual-theme or content-pack references to stable asset IDs. Runtime code
   should resolve those IDs through theme data, not hard-coded source paths.

10. Validate visible gameplay changes.
    If wiring changes the game, run the relevant typecheck, lint, unit,
    browser, and performance checks. Capture screenshots when readability or
    placement matters.

## When To Use Atlases

Use direct processed PNGs for a small number of assets or early review. Use
atlases when several approved assets are loaded together and request count
starts to matter.

The current accepted atlas workflow is dependency-free and local. It uses
`assets/atlases/paris_paper_cutout/atlas-groups.json` as input and writes
deterministic atlas PNG and JSON outputs under
`assets/atlases/paris_paper_cutout/`.

Do not add a new atlas tool without a separate dependency review. Keep atlas
pages mobile-safe, preferably at or below `2048 x 2048`, and keep frame keys
stable.

## PR Checklist

Before opening a PR that imports or wires visual assets, confirm:

- Existing approved project assets were checked first.
- Raw files are in `assets/source/`.
- Runtime files are in `assets/processed/` or `assets/atlases/`.
- Manifest entries exist and include approval, source, license, attribution,
  modifications, and notes.
- Attribution is updated when required.
- No runtime or visual theme code loads from `assets/source/`.
- No unapproved, placeholder, unclear-license, ripped, fan, protected-logo, or
  copied-style asset is used in gameplay.
- Pixel art is crisp, readable, and mobile-safe.
- `npm run assets:validate` passes.
- Atlas commands pass if atlas metadata or outputs changed.
- Runtime checks and screenshots are included when the asset appears in-game.

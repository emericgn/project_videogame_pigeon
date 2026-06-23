# 0009. Pixel-Art Asset Workflow

Status: Accepted
Date: 2026-06-22
Amended by: ADR 0012 for non-commercial project-use approval gates.

## Context

The game needs browser/mobile-readable pixel art for characters, enemies, VFX,
puzzles, layered environments, props, and UI. Multiple agents will import or
create art, so the repo needs a repeatable, safe workflow before gameplay code
depends on assets. The workflow must prevent unclear licenses, ripped sprites,
copyrighted characters, inconsistent density, and unvalidated folders while
preserving ADR 0001's visual-theme boundary.

## Decision

Use repository-level asset folders:

- Raw external, generated, concept, and reference material:
  `assets/source/`.
- Game-ready assets:
  `assets/processed/characters`, `assets/processed/enemies`,
  `assets/processed/tilesets`, `assets/processed/backgrounds`,
  `assets/processed/props`, `assets/processed/puzzles`,
  `assets/processed/ui`, and `assets/processed/vfx`.
- Atlas outputs: `assets/atlases`.
- Manifest: `assets/licenses/asset_manifest.json`.
- Attribution: `assets/licenses/ATTRIBUTION.md`.

Every processed asset needs a manifest entry. Runtime gates follow ADR 0012:
this non-commercial project uses `approved_for_project_use`; future commercial
checks use `approved_for_commercial_use`. Placeholders and unclear-license
assets remain blocked from gameplay.

Asset priority: existing approved project assets, verified external assets,
generated-original assets, then placeholder programmer art only when necessary.
Generated-original assets use license `project-owned-generated-original` unless
the owner says otherwise.

Detailed rules/backlog live in `docs/ART_DIRECTION.md`,
`docs/PIXEL_ART_RULES.md`, `docs/ASSET_PIPELINE.md`, and
`docs/ASSET_TODO.md`. Validation/maintenance scripts live in `scripts/assets/`
and use built-in Node modules unless a future dependency decision changes that.

## Consequences

- Agents have stable locations for raw sources, processed sprites, atlases,
  license metadata, and attribution.
- Provenance is reviewable before runtime use.
- Phaser import settings can stay pixel-perfect: nearest/point filtering, no
  mipmaps for pixel sprites, small sheets, and atlas planning.
- Manifest gates add metadata work but prevent accidental ripped, fan-made,
  no-derivatives, share-alike, GPL, or unclear-license art. ADR 0012 permits
  owner-approved non-commercial assets for this project only.
- Generated starter art stays draft until reviewed for art direction, mobile
  readability, and gameplay integration.

## Alternatives

- Import art beside gameplay code: rejected; mixes source, output, license
  state, and runtime usage.
- Use ad hoc feature folders: rejected; agents need shared validation rules.
- Trust search-result assets: rejected; previews do not prove license, author,
  attribution, modification, or commercial rights.
- Delay workflow: rejected because early slices already need safe placeholders
  and replacement paths.

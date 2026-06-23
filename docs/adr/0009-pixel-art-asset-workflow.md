# 0009. Pixel-Art Asset Workflow

Status: Accepted
Date: 2026-06-22
Amended by: ADR 0012 for non-commercial project-use approval gates.

## Context

The game needs beautiful pixel-art graphics for a browser/mobile 2.5D
action-adventure: characters, enemies, combat VFX, puzzles, layered
environments, props, and UI. Multiple agents will create or import art over
time, so the repository needs a safe repeatable workflow before gameplay code
depends on those assets.

The workflow must protect the project from unclear licenses, ripped sprites,
copyrighted characters, inconsistent visual density, and asset folders that are
hard to validate. It must also fit the accepted Phaser/Vite stack and the
existing modular boundary where visual themes own replaceable sprites, tiles,
animation definitions, UI skin tokens, and effects.

## Decision

Adopt a repository-level pixel-art asset workflow under `assets/`, with raw
source material separated from processed game-ready assets.

Raw external, generated, concept, and reference material lives under
`assets/source/`. Game-ready assets live under typed processed folders such as
`assets/processed/characters`, `assets/processed/enemies`,
`assets/processed/tilesets`, `assets/processed/backgrounds`,
`assets/processed/props`, `assets/processed/puzzles`, `assets/processed/ui`,
and `assets/processed/vfx`. Atlas outputs live under `assets/atlases`.

Every processed asset must have a manifest entry in
`assets/licenses/asset_manifest.json`. Attribution-required or useful
traceability entries must be documented in
`assets/licenses/ATTRIBUTION.md`. Runtime approval gates are defined by ADR
0012: this non-commercial project uses `approved_for_project_use`, while future
commercial release checks use `approved_for_commercial_use`. Placeholders and
unclear-license assets must remain blocked from gameplay.

Asset creation follows this priority: existing approved project assets first,
verified external assets second, generated-original assets third, and
placeholder programmer art only when necessary. Generated-original assets use
the `project-owned-generated-original` license unless the project owner says
otherwise.

Detailed art direction, legal/style rules, operational pipeline steps, and the
vertical-slice asset backlog live in:

- `docs/ART_DIRECTION.md`
- `docs/PIXEL_ART_RULES.md`
- `docs/ASSET_PIPELINE.md`
- `docs/ASSET_TODO.md`

Validation and maintenance scripts live in `scripts/assets/` and use built-in
Node.js modules so they can run without adding dependency risk.

## Consequences

- Future agents have a predictable place to add raw sources, processed sprites,
  atlases, license metadata, and attribution notes.
- Asset provenance becomes reviewable before an imported or generated asset can
  reach gameplay.
- Phaser import settings can stay pixel-perfect by default: nearest/point
  filtering, no mipmaps for pixel sprites, small animation sheets, and atlas
  planning for browser/mobile performance.
- The manifest approval gate creates extra metadata work, but prevents
  accidental use of ripped, fan-made, no-derivatives, share-alike, GPL, or
  unclear-license art. ADR 0012 permits owner-approved non-commercial assets
  for this project only.
- Starter generated art remains draft material until reviewed; it is not a
  substitute for final art direction review, mobile readability checks, or
  gameplay integration tests.

## Alternatives

- Add art directly where gameplay code imports it. This was rejected because it
  mixes source, processed output, license state, and runtime usage.
- Use ad hoc image folders per feature. This was rejected because multiple
  agents need shared categories and validation rules.
- Allow external assets based on search results alone. This was rejected because
  search-engine previews do not verify original license terms, commercial-use
  permission, author, attribution requirements, or modification rights.
- Delay the workflow until final art production. This was rejected because early
  gameplay slices already need placeholders, draft art, and safe replacement
  paths.

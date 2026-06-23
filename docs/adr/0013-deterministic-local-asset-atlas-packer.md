# 0013. Deterministic Local Asset Atlas Packer

Status: Accepted
Date: 2026-06-23

## Context

P6.9 needs packed atlas PNG/JSON outputs from
`assets/atlases/paris_paper_cutout/atlas-groups.json`. Existing Phaser/Vite
loading, project-use approval gates, and local PNG helpers are enough for the
current deterministic packing need. A new dependency would add registry,
license, lifecycle-script, lockfile, and maintenance review.

## Decision

Build atlas outputs with a repository-local deterministic Node.js script using
only built-in modules and shared local PNG RGBA helpers. Do not add a package
dependency for P6.9.

Input contract:
`assets/atlases/paris_paper_cutout/atlas-groups.json`.

Outputs per group:

- `assets/atlases/paris_paper_cutout/<group>-atlas.png`
- `assets/atlases/paris_paper_cutout/<group>-atlas.json`

Atlas JSON uses Phaser TexturePacker JSON Hash format. It must be
deterministic, with `frames` keyed by stable frame keys plus deterministic
`meta`, and no timestamps, absolute local paths, or machine-specific metadata.
Frames are unrotated/untrimmed unless a later ADR changes this. Frame keys:

- image assets: `<assetId>`
- sheet/tileset frames: `<assetId>/frame-0000`,
  `<assetId>/frame-0001`, and so on

The manifest keeps processed assets in `assets[]` and generated atlas outputs
in top-level `atlases[]`. Each atlas entry records:

- `id`, `theme_id`, `group_id`, `scope`
- `image`, `metadata`, `image_sha256`, `metadata_sha256`
- `approved_for_project_use`, `approved_for_commercial_use`
- `project_use_only_asset_ids`
- `members[{ asset_id, file, frame_keys }]`

For P6.9, atlas `scope` is `project`. `approved_for_project_use` is `true`
only when every member is project-approved. `approved_for_commercial_use` is
`true` only when every member is commercially approved.
`project_use_only_asset_ids` lists project-approved but non-commercial members.

Packing must read only project-approved processed PNGs, use top-level
`padding`, write transparent RGBA padding, respect group `maxPageSize`, and
fail clearly for unsupported PNG modes, missing files, non-divisible sheets,
duplicate frame keys, or oversized groups.

Runtime keeps direct-PNG loading until a later P6.9.4 PR switches one small
group to atlas loading with fallbacks and e2e coverage.

## Consequences

- Atlas generation stays dependency-free and avoids lockfile churn.
- Agents can regenerate atlas outputs locally/CI through reviewed scripts.
- Manifest traceability covers source-to-processed-to-atlas without treating
  atlas pages as source processed assets.
- Commercial review can identify project-only atlas members.
- Unsupported PNG formats must be normalized first or extend the helper with
  tests.

## Alternatives

- Add `pngjs`: rejected because local helpers are sufficient and dependency
  review/lockfile work is unnecessary.
- Add a full atlas packer such as `sharp`, `spritesmith`, or texture-packer
  package: rejected as too much dependency surface.
- Keep atlas groups metadata-only: rejected because P6.9 requires generated PNG
  and JSON before runtime atlas loading.

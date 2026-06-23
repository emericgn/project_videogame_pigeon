# 0013. Deterministic Local Asset Atlas Packer

Status: Accepted
Date: 2026-06-23

## Context

P6.9 needs real packed atlas PNG and JSON outputs from the reviewed
`assets/atlases/paris_paper_cutout/atlas-groups.json` metadata. The project
already has Phaser/Vite runtime loading, project-use asset approval gates, and
local PNG read/write routines used by the 32rogues crop script. Adding a new
atlas dependency would require registry, license, lifecycle-script, lockfile,
and maintenance review for a small deterministic packing problem.

The atlas output contract is durable because future runtime loading, validation,
and commercial-release review will depend on stable frame keys, traceable source
members, and predictable generated files.

## Decision

Build atlas outputs with a repository-local deterministic Node.js script using
only built-in modules and shared local PNG RGBA helpers. Do not add a package
dependency for P6.9.

`assets/atlases/paris_paper_cutout/atlas-groups.json` remains the input contract.
The builder writes one atlas page per current group to:

- `assets/atlases/paris_paper_cutout/<group>-atlas.png`
- `assets/atlases/paris_paper_cutout/<group>-atlas.json`

Atlas JSON must use Phaser TexturePacker JSON Hash format and remain
deterministic. It must write a `frames` object keyed by stable frame keys plus
deterministic `meta`, and it must not include timestamps, absolute local paths,
or machine-specific metadata. Frames are unrotated and untrimmed unless a later
ADR changes the atlas contract. Frame keys are stable:

- image assets use `<assetId>`
- sheet and tileset frames use `<assetId>/frame-0000`,
  `<assetId>/frame-0001`, and so on

The asset manifest keeps processed assets in `assets[]` and records generated
atlas outputs in a top-level `atlases[]` array. Each atlas entry records:

- `id`, `theme_id`, `group_id`, and `scope`
- `image`, `metadata`, `image_sha256`, and `metadata_sha256`
- `approved_for_project_use` and `approved_for_commercial_use`
- `project_use_only_asset_ids`
- `members[{ asset_id, file, frame_keys }]`

For P6.9, atlas `scope` is `project`. `approved_for_project_use` is `true` only
when every atlas member is project-approved. `approved_for_commercial_use` is
`true` only when every atlas member is commercially approved.
`project_use_only_asset_ids` contains member IDs that are project-approved but
not commercial-approved.

Atlas packing must read only project-approved processed PNGs, use the top-level
`padding` value from `atlas-groups.json`, write transparent RGBA padding between
frames, respect the group `maxPageSize`, and fail clearly for unsupported PNG
modes, missing files, non-divisible sheets, duplicate frame keys, or oversized
groups.

Runtime code must keep direct-PNG loading until a later P6.9.4 PR switches one
small group to atlas loading with fallbacks and e2e coverage.

## Consequences

- Atlas generation stays dependency-free and avoids lockfile churn.
- Agents can regenerate atlas outputs locally and in CI through reviewed
  repository scripts.
- The manifest preserves source-to-processed-to-atlas traceability without
  treating generated atlas pages as source processed assets.
- Commercial-release review can identify project-only atlas members from a
  machine-readable list.
- The local PNG helper supports the PNG modes used by the current reviewed
  groups; future unsupported formats must either be normalized first or extend
  the helper with tests.

## Alternatives

- Add `pngjs` and implement packing around it. This was rejected for P6.9
  because the local helper is already sufficient and a new package would add
  dependency review and lockfile work.
- Add a full atlas-packing dependency such as `sharp`, `spritesmith`, or a
  texture-packer package. This was rejected because those packages add more
  dependency surface than the current one-page grouped atlas need requires.
- Keep atlas groups metadata-only. This was rejected because P6.9 explicitly
  requires generated packed PNG and JSON outputs before runtime can switch to
  atlas loading.

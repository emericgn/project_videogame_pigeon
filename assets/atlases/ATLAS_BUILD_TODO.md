# Atlas Build Notes

## Current Status

- Runtime engine: Phaser (dependencies phaser@^3.90.0)
- Build tool: Vite (devDependencies vite@^8.0.16)
- Atlas pipeline: deterministic local generation implemented for P6.9.2
- Atlas validation: project-scope atlas checks implemented for P6.9.3
- Manifest: assets/licenses/asset_manifest.json
- Atlas group input: assets/atlases/paris_paper_cutout/atlas-groups.json
- Generated outputs: 6 atlas groups, 12 committed files, 296 frame keys

ADR `0013` accepts a dependency-free local atlas packer. P6.9 does not add a
package dependency for atlas generation. The builder reuses repository-local
PNG RGBA helpers and emits deterministic Phaser TexturePacker JSON Hash
metadata.

## Commands

- Build or refresh atlas PNG/JSON outputs and manifest atlas entries:
  `npm run assets:atlas:build`
- Check committed outputs without writing files:
  `npm run assets:atlas:check`
- Validate project assets and require atlas outputs:
  `node scripts/assets/validate_assets.js --scope=project --require-atlases`
- Equivalent atlas validation shortcut:
  `npm run assets:validate:atlases`

## Generated Contract

Generated atlas outputs stay under `assets/atlases/paris_paper_cutout/` using
the output paths reserved by `atlas-groups.json`. JSON uses Phaser
TexturePacker JSON Hash format with deterministic `frames` and `meta`, no
timestamps, no machine-local paths, unrotated and untrimmed frames, stable frame
keys, and transparent padding from the top-level `atlas-groups.json` `padding`
value. PNG output uses stored zlib blocks rather than platform-dependent
compression so committed image hashes remain stable across Node and zlib
versions. Atlas pages with 256 or fewer RGBA colors are emitted as indexed PNGs
to keep the runtime payload small without relying on non-deterministic
compression.

Frame keys are stable:

- image assets use `<assetId>`
- sheet and tileset frames use `<assetId>/frame-0000`,
  `<assetId>/frame-0001`, and so on

The asset manifest keeps processed assets in `assets[]` and records generated
atlas outputs in top-level `atlases[]` entries with hashes, approval scope,
project-only member IDs, source members, and stable frame keys.

## Runtime Status

P6.9.4 switches the default visual theme's `ui` group to Phaser atlas loading
through `this.load.atlas`. The six UI sprite entries keep their direct PNG
runtime URLs as fallback metadata, and debug/e2e state exposes the atlas load
source so later groups can be migrated deliberately. Other atlas groups remain
generated and validated outputs until a later runtime PR wires them.

## Safety Notes

- Do not write, optimize, rename, or delete files in `assets/processed`.
- Do not pack placeholder, unapproved, or unclear-license assets into runtime
  atlases.
- Keep atlas pages at or below `2048x2048`.
- Keep `assets/atlases/paris_paper_cutout/atlas-groups.json`,
  `assets/licenses/asset_manifest.json`, and generated atlas outputs in sync.
- Keep project-only member IDs visible for future commercial-release
  replacement or exclusion planning.

# Pixel Art Rules

Applies to all game art: existing, external, generated, placeholder,
processed, atlas, and reference assets.

## Legal Rules

- Prefer CC0, public-domain, self-made, generated-original, or paid
  commercial-use assets.
- Never use ripped sprites, fan art, copyrighted characters/logos/UI/maps,
  recognizable franchise designs, unclear licenses, or search-preview images
  without primary license verification.
- Avoid no-derivatives, GPL, and share-alike art unless the owner explicitly
  approves. Non-commercial art is allowed only for this non-commercial project
  when artist/owner approval is recorded and commercial use is blocked.
- Record every external asset in `assets/licenses/asset_manifest.json`; record
  attribution-required assets in `assets/licenses/ATTRIBUTION.md`.
- Gameplay use requires `approved_for_project_use: true`; future commercial
  release use requires `approved_for_commercial_use: true`.
- Generated-original assets use `source_type: generated` and
  `license: project-owned-generated-original` unless the owner says otherwise.
- External entries need `source_url` or `owner_approval_reference`, known
  `author`, `license`, approval flags, and `project_use_scope` before gameplay.
- Placeholder entries keep both approval flags `false`.
- No gameplay code may depend on an asset not approved for the target scope.

## Style Rules

- Keep pixel density consistent across characters, enemies, props, tiles,
  backgrounds, UI, and VFX.
- Do not mix pixel art with painterly, vector, anime, or 3D-rendered assets.
- Remove anti-aliasing where possible, snap sprites to the pixel grid, and use
  nearest-neighbor scaling.
- Use transparent PNGs for characters, enemies, props, UI, and VFX; prefer
  sprite sheets for animations.
- Keep outlines, contrast, palettes, pivots, shadows, and collision footprints
  consistent by category. Collision is authored separately from visual pixels.
- Optimize for mobile readability. Gameplay objects, combat sprites,
  telegraphs, puzzle objects, pickups, exits, and quest markers must remain
  visually distinct from backgrounds.
- Do not imitate the exact style of a specific commercial game, franchise, or
  living artist.

## Naming Rules

Use lowercase kebab-case. Include frame/cell dimensions when they are runtime
contract details. Use `-sheet` for animation sheets.

Examples:

- Characters: `player-idle-32x48.png`, `player-run-32x48-sheet.png`
- Enemies: `enemy-slime-idle-32x32-sheet.png`
- Tilesets: `forest-tileset-32x32.png`
- Props: `village-crate-32x32.png`
- Puzzles: `pressure-plate-32x32.png`, `locked-door-64x64.png`
- VFX: `slash-arc-64x64-sheet.png`, `hit-spark-32x32-sheet.png`
- UI: `heart-full-16x16.png`, `interact-button-32x32.png`

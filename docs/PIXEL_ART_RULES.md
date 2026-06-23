# Pixel Art Rules

These rules apply to every art asset used by the game: existing project art,
external assets, generated-original art, placeholders, processed sprites,
tilesets, backgrounds, UI, VFX, atlases, and references.

## Legal Rules

- Prefer CC0, public domain, self-made, generated-original, or paid
  commercial-use assets.
- Never use ripped sprites from commercial games.
- Never use copyrighted characters, logos, UI, maps, or recognizable franchise
  designs.
- Never use search-engine images unless the original license page is verified.
- Never use fan art.
- Never use assets with unclear licenses.
- Avoid no-derivatives, GPL, and share-alike art unless explicitly approved by
  the project owner. Non-commercial art is allowed only for this
  non-commercial project when artist/project-owner approval is recorded and the
  asset is blocked from commercial release.
- Every external asset must be recorded in
  `assets/licenses/asset_manifest.json`.
- Every attribution-required asset must be listed in
  `assets/licenses/ATTRIBUTION.md`.
- Assets may not be imported into this project's gameplay unless
  `approved_for_project_use` is `true`.
- Assets may not be imported into a future commercial release unless
  `approved_for_commercial_use` is `true`.
- For generated-original assets, set `source_type` to `generated` and
  `license` to `project-owned-generated-original` unless the project owner says
  otherwise.
- For external assets, `source_url` or `owner_approval_reference`, `author`
  when known, `license`, `approved_for_project_use`,
  `approved_for_commercial_use`, and `project_use_scope` must be completed
  before gameplay use.
- For placeholder art, `approved_for_project_use` and
  `approved_for_commercial_use` must both be `false`.
- No gameplay code may depend on an asset that is not approved for the target
  scope.

## Style Rules

- Keep consistent pixel density across characters, enemies, props, tiles,
  backgrounds, UI, and VFX.
- Do not mix pixel art with painterly, vector, anime, or 3D-rendered assets.
- Remove anti-aliasing where possible.
- Snap sprites to the pixel grid.
- Use transparent PNGs for characters, enemies, props, UI, and VFX.
- Prefer sprite sheets for animations.
- Keep outlines and contrast consistent.
- Optimize for readability on mobile screens.
- Use nearest-neighbor scaling for pixel art.
- Keep important gameplay objects visually distinct from background
  decoration.
- Keep combat sprites, telegraphs, puzzle objects, pickups, exits, and quest
  markers readable without zooming.
- Use limited palettes per biome, with enough contrast for silhouettes,
  interaction states, and hazards.
- Keep sprite pivots, shadows, and collision footprints consistent per
  category; collision must be authored separately from visual pixels.
- Do not imitate the exact style of a specific commercial game, franchise, or
  living artist.

## Naming Rules

Use lowercase kebab-case names. Include frame or cell dimensions in filenames
when dimensions are part of the runtime contract. Use `-sheet` for animation
sheets.

Characters:

- `player-idle-32x48.png`
- `player-run-32x48-sheet.png`
- `player-attack-sword-64x64-sheet.png`

Enemies:

- `enemy-slime-idle-32x32-sheet.png`
- `enemy-slime-attack-32x32-sheet.png`
- `enemy-bat-fly-32x32-sheet.png`

Tilesets:

- `forest-tileset-32x32.png`
- `ruins-tileset-32x32.png`

Props:

- `village-crate-32x32.png`
- `forest-bush-32x32.png`

Puzzles:

- `pressure-plate-32x32.png`
- `locked-door-64x64.png`
- `push-block-32x32.png`
- `lever-32x32.png`

VFX:

- `slash-arc-64x64-sheet.png`
- `hit-spark-32x32-sheet.png`
- `enemy-death-puff-32x32-sheet.png`

UI:

- `heart-full-16x16.png`
- `coin-icon-16x16.png`
- `attack-button-32x32.png`
- `interact-button-32x32.png`

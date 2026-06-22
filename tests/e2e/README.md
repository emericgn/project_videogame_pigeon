# E2E Tests

Playwright smoke tests run against the local Vite preview server from
`playwright.config.ts`.

The playable-loop smoke spec uses `/?e2e=1`, which enables
`window.__PARIS_PIGEON_DEBUG__`. The scene should keep that debug object updated
with stable browser-visible state instead of Phaser internals:

- `questState`, `objective`, and `completed`
- `playerPosition`
- `activePrompt`
- `interactables` with `id`, `x`, `y`, `interactionRadius`, and optional
  `enabled`

The approved player visual asset smoke check in
`player-visual-asset.spec.ts` expects one additional deterministic signal from
the runtime wiring:

- `playerVisual.renderer`: `sprite` when the approved raster sprite path is
  active
- `playerVisual.assetId`: stable approved asset ID, for example
  `player-idle-32x48`
- `playerVisual.sourcePath`: processed runtime path, for example
  `assets/processed/characters/player-idle-32x48.png`
- `playerVisual.textureKey`: non-empty Phaser texture key used by the active
  player display object
- `playerVisual.approvedForCommercialUse`: `true`

The P4 smoke coverage loads the first playable scene, starts Crumb Courier with
keyboard input, verifies the local save after quest progress, reloads from that
save, and completes the quest. Keep the debug state deterministic enough for the
test to navigate by authored interactable IDs rather than canvas pixels.

Accessibility-focused e2e checks live in `accessibility.spec.ts` and cover the
keyboard-only quest path plus pause settings for subtitles and reduced motion.

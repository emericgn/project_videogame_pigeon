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
- `playerVisual.approvedForProjectUse`: `true`
- `playerVisual.approvedForCommercialUse`: `true`
- `visualAssets[]`: selected visual-theme assets registered by Phaser, with
  `assetId`, `sourcePath`, `loaded`, `textureKey`,
  `approvedForProjectUse`, `approvedForCommercialUse`, and optional atlas
  fields: `loadSource`, `atlasId`, `atlasFrameKey`, `atlasImagePath`, and
  `atlasMetadataPath`
- `visualAtlases[]`: selected visual-theme atlases registered by Phaser, with
  `atlasId`, `groupId`, `imagePath`, `metadataPath`, `loaded`, and `textureKey`
- `worldVisuals[]`: data-driven decorative world overlays that were actually
  created for the current zone or interactables, including optional atlas
  `loadSource`, `atlasId`, and `atlasFrameKey` fields; gameplay collision and
  quest progression still come from content data, not these overlays

The P4 smoke coverage loads the first playable scene, starts Crumb Courier with
keyboard input, verifies the local save after quest progress, reloads from that
save, and completes the quest. Keep the debug state deterministic enough for the
test to navigate by authored interactable IDs rather than canvas pixels.

P5 terrace coverage is prepared for `street_terrasses_table_republic`. Until the
runtime publishes that quest through the browser-visible debug surface, the test
is skipped after loading the game. The expected generic quest surface is:

- `quests[]` with an entry whose `questId` is
  `street_terrasses_table_republic`
- each quest entry exposes `status` plus either `objective` or `objectiveId`
- the local save contains a matching `quests[]` entry with status `active`
  during progress and `completed` after delivery
- the smoke first completes `crumb_courier`, then Table Republic unlocks from
  the authored prerequisite and reward condition
- enabled interactables expose these IDs in order:
  `item_fanfare_stamped_score`, `prop_chalkboard_table_12`,
  `prop_umbrella_cover`, and `npc_strike_steward`

Accessibility-focused e2e checks live in `accessibility.spec.ts` and cover the
keyboard-only quest path plus pause settings for subtitles and reduced motion.

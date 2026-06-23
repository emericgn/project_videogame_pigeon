# E2E Tests

Playwright smoke tests run against the local Vite preview server from
`playwright.config.ts`.

`/?e2e=1` enables `window.__PARIS_PIGEON_DEBUG__`. Keep this browser-visible
state deterministic and independent of Phaser internals.

Core playable-loop fields:

- `questState`, `objective`, `completed`
- `playerPosition`
- `activePrompt`
- `interactables[]` with `id`, `x`, `y`, `interactionRadius`, optional
  `enabled`

Visual asset smoke fields:

- `playerVisual.renderer`: `sprite` when approved player art is active, or
  `primitive` when the procedural fallback is used
- `playerVisual.assetId`, `sourcePath`, `textureKey`,
  `approvedForProjectUse`, `approvedForCommercialUse` for the active approved
  player sprite
- `visualAssets[]`: `assetId`, `sourcePath`, `loaded`, `textureKey`,
  `approvedForProjectUse`, `approvedForCommercialUse`, optional `loadSource`,
  `atlasId`, `atlasFrameKey`, `atlasImagePath`, `atlasMetadataPath`,
  `packId`, `budgetGroup`, `loadPhase`, `fallbackReason`
- `visualAtlases[]`: `atlasId`, `groupId`, `imagePath`, `metadataPath`,
  `loaded`, `textureKey`, optional `packId`, `budgetGroup`, `loadPhase`,
  `fallbackReason`
- `visualPacks[]`: `packId`, `budgetGroup`, `loadPhase`, `spriteIds`,
  `atlasIds`, optional `zoneIds`, `zoneKinds`, `failedReason`, and
  `loaded`/`loading` flags
- `worldVisuals[]`: created decorative overlays for current zone/interactables,
  optional atlas and pack fields; gameplay collision/progression still comes
  from content data

P4 smoke loads the first playable scene, starts Crumb Courier by keyboard,
verifies local save progress, reloads from that save, and completes the quest.
Navigate by authored interactable IDs, not canvas pixels.

P5 terrace coverage for `street_terrasses_table_republic` is skipped until that
quest appears in debug state. Expected generic quest surface:

- `quests[]` entry with `questId: "street_terrasses_table_republic"`
- each quest exposes `status` plus `objective` or `objectiveId`
- local save contains matching `quests[]` status `active` during progress and
  `completed` after delivery
- Table Republic unlocks after `crumb_courier`
- enabled interactables in order: `item_fanfare_stamped_score`,
  `prop_chalkboard_table_12`, `prop_umbrella_cover`, `npc_strike_steward`

Accessibility e2e checks live in `accessibility.spec.ts` and cover the
keyboard-only quest path plus pause settings for subtitles and reduced motion.

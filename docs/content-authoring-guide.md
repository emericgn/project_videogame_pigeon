# Content Authoring Guide

Status: Draft
Date: 2026-06-22

Guide for adding replaceable stories, quests, zones, themes, audio, music,
equipment, items, and localization-ready text without rewriting engine code.

Use with [`contracts/`](contracts/), [`specs/first-playable.md`](specs/first-playable.md),
[`asset-policy.md`](asset-policy.md), and accepted ADRs in [`adr/`](adr/).
Contracts are the portable authored-data source of truth. TypeScript manifests
under `src/` are examples; runtime helper fields are not permanent JSON
contract fields unless a schema documents them.

## Sources Of Truth

- ADR [`0001`](adr/0001-browser-game-engine-architecture.md): Phaser-specific
  code stays in runtime/scene integration; content/themes/audio/appearance and
  equipment stay data-driven.
- ADR [`0002`](adr/0002-project-stack-and-ci.md): npm, Vite, TypeScript,
  Vitest, ESLint, Playwright.
- ADR [`0003`](adr/0003-local-security-and-command-safety.md): external assets,
  dependencies, generated content, and scripts are untrusted until reviewed.
- ADR [`0004`](adr/0004-branch-and-pull-request-workflow.md): fresh task branch,
  small PR, validation notes, no direct `main`.
- ADR [`0007`](adr/0007-adventure-quest-design-guidelines.md): Paris quest loop,
  tone, philosophical spine, content-pack boundaries.
- ADR [`0008`](adr/0008-generic-quest-runtime-boundary.md): pure quest runtime;
  scene adapters apply side effects.
- [`contracts/README.md`](contracts/README.md): schema versioning, stable IDs,
  asset paths, extension points, cross-file validation.

## Principles

- Keep content declarative. Do not import Phaser, mutate scenes directly, or
  encode quest/story rules in rendering code.
- Use stable IDs matching `resourceId`: lowercase, no spaces, only `.`, `_`,
  `/`, or `-`.
- Treat IDs as public contract values; renames can break saves, rewards,
  dialogue, theme mappings, and tests unless migration/alias exists.
- Keep PRs small: one story arc, theme, equipment catalog, or zone extension.
- Cross-reference by IDs (`zoneId`, `questId`, `targetId`, `visualThemeId`,
  `audioThemeId`, `musicCueId`, `ambientCueId`, sprite IDs, item IDs, catalog
  IDs), not direct module imports.
- Use `extensions` only for planned provider data; schemas reject unknown
  top-level fields.
- Include provenance for art, fonts, music, sound, and generated assets.

## Flow

1. Read the relevant contract/schema and runtime example.
2. Sketch the player-facing beat: start, visible state, speaker, state change,
   completion check.
3. Reserve stable IDs for zones, spawns, exits, interactables, NPCs, dialogue,
   quests, objectives, rewards, audio events/cues, sprites, equipment, items,
   and appearance options.
4. Use localization-ready text when translation is likely:

   ```json
   {
       "default": "Tiny Beret",
       "translations": {
           "fr": "Mini beret"
       }
   }
   ```

5. Validate schema shape, then cross-file references, asset paths, uniqueness,
   and compatibility.
6. Add focused tests for runtime behavior, validation, save compatibility, or
   quest transitions.
7. Record commands and gaps in the PR.

## Stories, Quests, And Zones

Content packs use [`contracts/content-pack.schema.json`](contracts/content-pack.schema.json).
First playable scope is in [`specs/first-playable.md`](specs/first-playable.md);
runtime example: `src/content/packs/firstPlayablePack.ts`. The quest bible
[`paris-quest-bible.md`](paris-quest-bible.md) owns durable adventure structure,
tone, philosophy, locations, and review criteria.

Required pack fields: `schemaVersion`, `kind`, `id`, `version`, `title`,
`defaultLocale`, `start`, `zones`, `interactables`, `quests`, `dialogue`.

Quest rules:

- Put premise, objectives, rewards, dialogue, NPCs, interactables, and effects
  in content data, not scenes.
- Model objectives with clear `kind`, `description`, optional `targetId`,
  optional `condition`, and `effectsOnComplete`.
- Use `startEffects`, objective effects, and rewards for `start-quest`,
  `complete-quest`, `set-flag`, `add-item`, `play-cue`, `grant-appearance`.
- Keep dialogue short enough for HUD/dialogue UI; split long exchanges.
- Give recurring jokes authored setup, payoff, and reviewable dialogue IDs.
- Make progression deterministic enough for tests to assert accepted state,
  objective completion, inventory/flag changes, and final completion.

Zone rules:

- Valid `kind`: `city`, `metro`, `restaurant`, `nature`, `interior`, `custom`.
- Define `size`, at least one `spawnPoint`, `exits`, collision `blockers`, and
  `decorativeRects`.
- Keep spawns in bounds; exits target existing `targetZoneId` and
  `targetSpawnPointId`.
- Use `blockers` for collision and `decorativeRects` for non-blocking dressing.
  Label important rectangles.
- Set `depthY` for intentional vertical sort depth.
- Connect zones through data exits, not scene scripts.
- Add `musicCueId`, `ambientCueId`, or `visualVariantId` only when matching
  audio/visual theme IDs exist.
- Playable zone PRs should note start spawn, exits tested, keyboard traversal,
  blockers, and camera/depth limits.

## Visual Themes

Themes use [`contracts/visual-theme.schema.json`](contracts/visual-theme.schema.json);
runtime example: `src/themes/defaultVisualTheme.ts`.

- `kind` is `visual-theme`; paths stay relative to `assetRoot`.
- Use `supportedContentPackIds` for pack-specific themes.
- Keep sprite, tileset, animation, UI skin, palette, variant, and effect IDs
  stable.
- Use web-friendly formats and source/license notes for asset folders.
- Keep UI skin readable over HUD, inventory, dialogue, map, pause, and settings.
- Use `variants` for zone kinds without leaking implementation details into
  content packs.

Premium pixel-art guidance: describe qualities, not named reference games. Do
not copy protected assets, layouts, silhouettes, UI compositions, logos,
trademarks, or recognizable presentation. Keep art, palettes, animations, UI
tokens, effects, and variants in theme data; content/runtime reference stable
IDs. Document new contract fields before multiple agents depend on them.

Visual review checklist:

- Paris-specific charm and cohesion.
- Readable silhouettes, targets, exits, hazards, quest markers, and layers at
  the game viewport.
- Clear animation timing without bloating budgets.
- Modular theme boundaries.
- Original/IP-safe art and provenance.
- Accessible HUD/dialogue/quest/map/inventory/pause/settings skins.
- Documented size, request-count, load-time, and FPS impact.

Capture a browser screenshot when visuals change.

## Audio Themes

Audio themes use [`contracts/audio-theme.schema.json`](contracts/audio-theme.schema.json);
runtime example: `src/audio/defaultAudioTheme.ts`.

- Define mixer `buses` (`music`, `ambience`, `sfx`, `ui`, `voice`) before cues.
- Define logical cue IDs for music, ambience, stingers, SFX, UI sounds, and
  voice-like captions; `sources` stay relative to `assetRoot`.
- Use `eventMappings` so content/scenes emit logical events rather than file
  paths.
- Caption audio carrying story/objective/gameplay information.
- Use loops only for persistent music/ambience and document fade behavior.
- Include source, license, generated metadata, and file-size notes.

Validate cue IDs, bus IDs, mappings, paths, missing assets, captions, and
redistribution safety.

## Equipment, Items, Appearance

Equipment uses [`contracts/equipment.schema.json`](contracts/equipment.schema.json);
appearance uses [`contracts/player-customization.schema.json`](contracts/player-customization.schema.json).
Examples: `src/player/defaultEquipmentCatalog.ts`,
`src/player/defaultAppearanceCatalog.ts`.

Equipment rules:

- Define slots before items. Slot IDs such as `head`, `beak`, `wings`,
  `trinket` are referenced by wearable behavior.
- Choose `itemType`: `wearable`, `usable`, `quest`, `currency`, `material`,
  `cosmetic`, or `custom`.
- Wearables need `equip.slotIds`; usables need `use.effects`.
- Keep quest items separate from cosmetic rewards unless one ID intentionally
  unlocks both inventory and appearance.
- Use `iconSpriteId` only when the active visual theme provides it.
- Validate stack limits and reward quantities so save normalization preserves
  intended items.

Appearance rules:

- Define slots, options, palettes, and presets as data.
- Keep slot `layerOrder` stable.
- Reference sprite, animation set, and palette IDs instead of rendering logic.
- Use contract-shaped `unlockCondition` values in portable data.
- Check accessory conflicts.

## Localization

Localized text can be a string or `{ "default": "...", "translations": {} }`.
Prefer the object form for multi-language content.

- Set `defaultLocale`; set `supportedLocales` when translations exist.
- Keep user-facing strings in content, theme, audio captions, equipment, or
  appearance data, not engine modules.
- Do not concatenate translated fragments in code.
- Keep string IDs stable/semantic.
- Add captions/subtitles for story-relevant audio and stingers.
- Check UI fit in English and longest included translation.

## Validation And PR Checklist

Smallest relevant command set:

- Docs-only: `npm run typecheck` unless links/generated docs need more.
- Content/equipment/appearance/theme/audio data: `npm run typecheck` and
  `npm test`.
- Runtime/UI/playable zone: `npm run typecheck`, `npm test`, and `npm run build`
  or focused browser smoke.
- Browser gameplay once smoke tests exist: `npm run test:e2e`.

Manual checks:

- Schema shape matches contract version `0.1.0`.
- IDs are unique and valid `resourceId`.
- Cross-file references resolve: zones, spawns, exits, quests, interactables,
  dialogue, sprites, cues, buses, items, equipment slots, appearance slots,
  palettes, supported packs.
- Asset paths are relative, stay inside package/theme root, and do not traverse
  upward.
- New assets have source, license, attribution, and generated notes.
- Save-affecting IDs/catalog versions are backward-compatible or documented.
- Keyboard-only play remains possible.

PR checklist:

- Fresh task branch from `main`; no direct commits to `main`.
- Small scoped diff for one content/theme/audio/equipment/doc change.
- No unrelated refactors, dependency updates, generated files, or TODO status
  changes unless requested.
- Contract/spec/ADR links included for durable rule changes.
- Asset provenance documented for every new asset.
- Validation commands/results in PR body.
- Screenshots/gameplay notes for visual, UI, zone, or quest changes.
- Known gaps called out.

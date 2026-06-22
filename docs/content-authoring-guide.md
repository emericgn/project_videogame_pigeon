# Content Authoring Guide

Status: Draft
Date: 2026-06-22

## Purpose

This guide helps future agents add replaceable stories, quests, zones, visual
themes, audio themes, music, equipment, items, and localization-ready text
without rewriting engine code.

Use this guide with the data contracts in [`contracts/`](contracts/), the first
playable spec in [`specs/first-playable.md`](specs/first-playable.md), the asset
rules in [`asset-policy.md`](asset-policy.md), and the accepted ADRs in
[`adr/`](adr/). The contracts are the source of truth for portable authored data.
Existing TypeScript manifests under `src/` are useful examples, but runtime
helper fields there should not be treated as permanent JSON contract fields
unless the matching schema documents them.

## Source Of Truth

- Architecture boundary: ADR
  [`0001`](adr/0001-browser-game-engine-architecture.md) keeps Phaser-specific
  code inside runtime and scene integration layers. Content packs, themes, audio
  mappings, appearance, and equipment must stay data-driven.
- Stack and validation: ADR [`0002`](adr/0002-project-stack-and-ci.md) defines
  npm, Vite, TypeScript, Vitest, ESLint, and future Playwright smoke tests.
- Local safety: ADR
  [`0003`](adr/0003-local-security-and-command-safety.md) treats external assets,
  dependencies, generated content, and scripts as untrusted until reviewed.
- Branch and PR workflow: ADR
  [`0004`](adr/0004-branch-and-pull-request-workflow.md) requires a fresh task
  branch, a small PR, validation notes, and no direct commits to `main`.
- Adventure quest design: ADR
  [`0007`](adr/0007-adventure-quest-design-guidelines.md) defines the shared
  Paris quest loop, tone, philosophical spine, and content-pack boundaries.
- Generic quest runtime: ADR
  [`0008`](adr/0008-generic-quest-runtime-boundary.md) keeps reusable quest
  progression in pure runtime code and scene-specific side effects in adapters.
- Contracts: [`contracts/README.md`](contracts/README.md) explains schema
  versioning, stable IDs, asset-path rules, extension points, and cross-file
  validation expectations.

## Authoring Principles

- Keep content declarative. Avoid importing Phaser, mutating scenes directly, or
  encoding quest/story rules in rendering code.
- Prefer stable, readable IDs that match the `resourceId` contract: lowercase,
  no spaces, and only the allowed separators `.`, `_`, `/`, or `-`.
- Treat IDs as public contract values. Renaming an ID can break saves, rewards,
  dialogue links, theme mappings, and tests unless a migration or alias exists.
- Keep packages small and purposeful. One story arc, theme, equipment catalog, or
  zone extension per PR is easier to validate and review.
- Add cross-references through IDs, not direct module imports. Content should
  reference `zoneId`, `questId`, `targetId`, `visualThemeId`, `audioThemeId`,
  `musicCueId`, `ambientCueId`, sprite IDs, item IDs, and catalog IDs.
- Use `extensions` only for planned extension-provider data. Unknown top-level
  fields are rejected by the schemas.
- Include provenance for all art, fonts, music, sound, and generated assets as
  described in [`asset-policy.md`](asset-policy.md).

## Authoring Flow

1. Read the relevant contract schema and the matching runtime example.
2. Sketch the player-facing beat: where the pigeon starts, what the player sees,
   who speaks, what changes state, and what validates completion.
3. Choose stable IDs before writing data. Reserve IDs for zones, spawn points,
   exits, interactables, NPCs, dialogue nodes, quests, objectives, rewards, audio
   events, cues, sprites, equipment slots, items, and appearance options.
4. Write localized text in a localization-ready shape. Prefer the contract
   `localizedText` object form when translation is likely:

   ```json
   {
     "default": "Tiny Beret",
     "translations": {
       "fr": "Mini beret"
     }
   }
   ```

5. Validate the package in two passes: schema shape first, then cross-file
   references, asset paths, uniqueness, and compatibility.
6. Add or update focused tests when the authored data affects runtime behavior,
   validation, save compatibility, or quest state transitions.
7. Record validation commands and any known gaps in the PR.

## Stories And Quests

Author story and quest data through the content pack contract:
[`contracts/content-pack.schema.json`](contracts/content-pack.schema.json).
The first playable story shape is described in
[`specs/first-playable.md`](specs/first-playable.md), and the current runtime
example is `src/content/packs/firstPlayablePack.ts`.
Use the Paris quest bible in
[`paris-quest-bible.md`](paris-quest-bible.md) for durable adventure structure,
tone rules, philosophical themes, location concepts, and quest review criteria.

Required content pack fields include `schemaVersion`, `kind`, `id`, `version`,
`title`, `defaultLocale`, `start`, `zones`, `interactables`, `quests`, and
`dialogue`.

When adding story content:

- Put premise, objectives, rewards, dialogue, NPCs, interactables, and state
  effects in content data. Do not hard-code them into a scene.
- Model quests as a sequence of objectives with clear `kind`, `description`,
  optional `targetId`, optional `condition`, and `effectsOnComplete`.
- Use `startEffects`, objective effects, and reward entries for state changes
  such as `start-quest`, `complete-quest`, `set-flag`, `add-item`, `play-cue`,
  and `grant-appearance`.
- Keep dialogue nodes short enough for the HUD/dialogue UI to display without
  layout changes. Split long exchanges into multiple nodes or lines.
- Use recurring jokes and story callbacks intentionally. A joke should have an
  authored setup, payoff, and dialogue IDs that can be checked during review.
- Make quest progression deterministic. A test should be able to assert the
  accepted state, objective completion, inventory or flag changes, and final
  quest completion.

## Zones

Zones live inside content packs. Valid zone `kind` values are `city`, `metro`,
`restaurant`, `nature`, `interior`, and `custom`.

When adding or changing zones:

- Define `size`, at least one `spawnPoint`, any `exits`, collision `blockers`,
  and `decorativeRects`.
- Keep spawn points inside the zone bounds and make every exit target an
  existing `targetZoneId` and `targetSpawnPointId`.
- Use `blockers` for collision and `decorativeRects` for non-blocking set
  dressing. Give important rectangles labels so debugging and review are easier.
- Set `depthY` when a blocker or decoration should sort at a specific vertical
  depth rather than by its default rectangle position.
- Connect zones through data-defined exits instead of scene-specific scripts.
- Add `musicCueId`, `ambientCueId`, or `visualVariantId` only when the matching
  audio or visual theme IDs exist.

For a playable zone PR, include notes on the starting spawn, all exits tested,
keyboard-only traversal, blockers that protect map boundaries, and any known
camera or depth-sorting limitations.

## Visual Themes

Visual themes use
[`contracts/visual-theme.schema.json`](contracts/visual-theme.schema.json).
The current runtime example is `src/themes/defaultVisualTheme.ts`.

Author visual themes as replaceable manifests:

- Set `kind` to `visual-theme`, provide a stable `id`, and keep all file paths
  relative to `assetRoot`.
- Define `supportedContentPackIds` when a theme is intended for specific packs.
- Keep sprite, tileset, animation, UI skin, palette, variant, and effect IDs
  stable. Content and appearance catalogs may reference those IDs.
- Use web-friendly image formats and include source and license notes for every
  asset folder.
- Keep UI skin tokens readable over the current HUD, inventory, dialogue, map,
  pause, and settings surfaces.
- Use `variants` to adapt the theme to zone kinds such as city, metro,
  restaurant, or nature without forcing content packs to know implementation
  details.

### Pixel-Art 2.5D Theme Guidance

Premium pixel-art themes should describe visual qualities, not named reference
games. Future agents may study successful 2.5D adventure presentation for
readability, pacing, staging, and polish, but docs, prompts, PR notes, and asset
briefs should not name reference games as the target style. Do not copy
protected assets, layouts, character silhouettes, UI compositions, logos,
trademarks, or a recognizable trademark presentation.

Keep pixel-art theme work inside the visual-theme contract. Sprites, tiles,
animation sets, palettes, UI skin tokens, effects, and zone variants belong in
the theme manifest and assets; story, quest, audio, equipment, and runtime code
should reference theme IDs instead of importing or hard-coding art decisions.
If a visual idea requires new contract fields, document the contract change
before multiple agents depend on it.

Keep browser performance visible while upgrading art. Record any expected asset
size, request-count, load-time, or frame-rate impact in the PR notes. Prefer
small atlases, compressed web-friendly files, reused palettes, and limited
animation frame counts when they preserve charm and readability.

### Premium Pixel-Art Art Review Checklist

- Charm: the theme feels funny, pigeon-scale, Paris-specific, and cohesive
  across streets, metro, restaurants, cafe terrasses, nature, crowds, props, and
  quest landmarks.
- Readability: silhouettes, interaction targets, exits, hazards, collectibles,
  quest markers, foregrounds, and backgrounds remain easy to parse at the game
  viewport.
- Animation feel: idle, walk, fly-hop, NPC, crowd, prop, equipment, interaction,
  and quest-feedback animations have clear timing, weight, loops, and readable
  anticipation without bloating the asset budget.
- Modular theme boundaries: art, palettes, animation definitions, UI skin
  tokens, effects, and zone variants stay in the visual theme; content packs and
  runtime code reference stable IDs only.
- Originality and IP safety: the art does not copy named games, protected
  assets, protected layouts, logos, trademarks, recognizable characters, or a
  trademarked style presentation.
- Asset provenance: every added or changed asset has source, creator, license,
  attribution, modification notes, and generated-asset metadata where relevant.
- Accessibility and text readability: HUD, dialogue, quest log, map, inventory,
  pause, and settings skins keep contrast, text size, focus states, subtitles,
  keyboard-only play, and reduced-motion settings readable.
- Performance budget impact: new visuals document asset size, request count,
  load-time risk, frame-rate risk, and any mitigation needed to stay inside the
  accepted production budgets.

For visual review, run the relevant validation command and capture a browser
screenshot when the change affects what players see.

## Audio Themes And Music

Audio themes use
[`contracts/audio-theme.schema.json`](contracts/audio-theme.schema.json). The
current runtime example is `src/audio/defaultAudioTheme.ts`.

Author audio themes as logical cue maps:

- Define mixer `buses` first. Use bus kinds such as `music`, `ambience`, `sfx`,
  `ui`, and `voice` so settings can control volume predictably.
- Define cue IDs for music, ambience, stingers, sound effects, UI sounds, and
  voice-like captions. Keep `sources` relative to `assetRoot`.
- Use `eventMappings` to connect runtime event IDs to cue IDs. Content and
  scenes should emit logical events rather than selecting asset files directly.
- Add captions for audio that carries story, objective, or gameplay information.
- Use loops only for music or ambience intended to persist, and document fade
  behavior for transitions.
- Include source notes, license, generated-asset metadata, and file size notes
  for music and sound effects.

Audio validation should check cue IDs, bus IDs, event mappings, relative paths,
missing assets, captions, and whether the sound is safe to redistribute.

## Equipment, Items, And Appearance

Equipment catalogs use
[`contracts/equipment.schema.json`](contracts/equipment.schema.json). Player
appearance catalogs use
[`contracts/player-customization.schema.json`](contracts/player-customization.schema.json).
Current examples live in `src/player/defaultEquipmentCatalog.ts` and
`src/player/defaultAppearanceCatalog.ts`.

When adding equipment or items:

- Define slots before items. Slot IDs such as `head`, `beak`, `wings`, and
  `trinket` are referenced by wearable item behavior.
- Choose `itemType` deliberately: `wearable`, `usable`, `quest`, `currency`,
  `material`, `cosmetic`, or `custom`.
- Give wearable items `equip.slotIds`; give usable items `use.effects`.
- Keep quest items separate from cosmetic rewards unless the same ID is meant to
  unlock both inventory state and appearance.
- Use `iconSpriteId` only when the active visual theme provides that sprite.
- Validate inventory stack limits and reward quantities so save normalization
  cannot silently discard intended items.

When adding appearance options:

- Define slots, options, palettes, and presets as data.
- Keep slot `layerOrder` stable so appearance layers render consistently.
- Reference sprite IDs, animation set IDs, and palette IDs instead of embedding
  rendering logic in the option.
- Use contract-shaped `unlockCondition` values in portable data. Current runtime
  examples may use narrower placeholders until the JSON authoring pipeline is
  expanded.
- Check conflicts between options when accessories cannot be worn together.

## Localization Readiness

The current contract version supports localized text as either a plain string or
an object with `default` and optional `translations`. Prefer the object form for
new content that may ship in more than one language.

Localization-ready authoring rules:

- Set `defaultLocale` on content packs and `supportedLocales` when translations
  are included.
- Keep all user-facing strings in content, theme, audio caption, equipment, or
  appearance data. Avoid adding player-facing text directly to engine modules.
- Do not concatenate translated fragments in code. Author full sentences or
  lines so translators can preserve grammar and jokes.
- Keep string IDs stable and semantic. The text can change without changing the
  ID.
- Add captions or subtitles for story-relevant audio and stingers.
- Check UI fit in English and the longest included translation.

## Validation Checklist

Run the smallest relevant command set for the change:

- Docs-only change: `npm run typecheck` is enough unless links or generated docs
  need additional checks.
- Content, equipment, appearance, visual theme, or audio theme data:
  `npm run typecheck` and `npm test`.
- Runtime behavior, UI, or playable zone changes: `npm run typecheck`,
  `npm test`, and either `npm run build` or the relevant browser smoke test.
- Browser gameplay change once smoke tests exist: `npm run test:e2e`.

Manual validation should include:

- Schema shape matches the contract version `0.1.0`.
- IDs are unique within their collection and valid `resourceId` values.
- Cross-file references resolve: zones, spawn points, exits, quests,
  interactables, dialogue, sprites, cues, buses, items, equipment slots,
  appearance slots, palettes, and supported content packs.
- Asset paths are relative, do not traverse upward, and resolve under the
  package or theme root.
- New assets have source, license, attribution, and generated-asset notes where
  applicable.
- Save-affecting IDs and catalog versions are backward-compatible or documented
  with a migration plan.
- Keyboard-only play remains possible for playable content.

## PR Checklist For Content Agents

- Fresh task branch from `main`; no direct commits to `main`.
- Small scoped diff for one content, theme, audio, equipment, or documentation
  change.
- No unrelated refactors, dependency updates, generated files, or TODO status
  changes unless the task explicitly asks for them.
- Contract/spec/ADR links included when the PR changes durable rules.
- Asset provenance documented for every new asset.
- Validation commands and results recorded in the PR body.
- Screenshots or gameplay notes included for visual, UI, zone, or quest changes.
- Known gaps called out, especially missing browser smoke coverage, placeholder
  assets, untranslated strings, or future migration needs.

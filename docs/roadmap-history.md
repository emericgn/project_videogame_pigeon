# Roadmap History

Detailed implementation history lives in git, pull requests, ADRs, and the
focused docs referenced below. Keep `TODO.md` focused on active and future work.

## Planned And Blocked Details

Detailed scope for compact future items listed in `TODO.md`.

- P8.9 Post-budget asset experience enhancement. Use new P8.8 headroom to make
  the playable experience richer, denser, and more specific without bypassing
  asset approval or lazy-loading boundaries. Target Paris streets/cafe
  terrasses, metro/RATP checks, Stalingrad station texture, Bois de Vincennes
  free party, Catacombes atmosphere, Marais gallery/cafe details, quais fanfare
  activity, and strike crowd detail. Prefer approved assets, update manifest,
  attribution, atlas metadata, and visual-theme references before gameplay use.
  Add layered backgrounds, reusable props, ambient actor variants, readable
  quest objects, localized visual jokes, UI icons, VFX, and transition details
  through content/theme data. Validate budgets, assets, screenshots, and FPS.
- P8.10 Zone composition and readability pass. Create a review matrix for Paris
  streets/cafe terrasses, metro/RATP checks, Stalingrad, Bois de Vincennes,
  Catacombes, Marais gallery/cafe, quais fanfare, and Republique strike. Track
  exits, paths, quest objects, interactables, blockers, ambient actors,
  foreground occlusion, and mobile readability. Improve depth layering and
  silhouettes, add composition rules where repeated problems appear, capture
  before/after desktop/mobile screenshots, and convert repeated readability
  failures into validation or checklist rules.
- P8.11 Asset streaming and quality-tier pass. Audit current loading in
  `src/scenes/BootScene.ts`, visual theme manifests, atlas groups, and Vite
  output. Define shared, per-zone, per-theme, UI, audio, and optional effect
  pack boundaries. Implement or plan transition preloading, explicit fallbacks,
  quality-tier metadata, reduced-density variants, performance reporting, and
  validation for budgets, atlas checks, dense-zone smoke, reload/transition,
  and FPS samples.
- P8.12 Audio and ambience enrichment pass. Audit audio theme contracts, cue
  IDs, quest `play-cue` effects, subtitles/captions, and missing docs. Define
  per-zone ambience, music, stingers, UI sounds, quest feedback, and transitions
  in audio-theme data. Add or plan source/license/approval rules equivalent to
  visual assets, implement an initial metro/Stalingrad and Bois de Vincennes
  slice, cover volume/mute/subtitles/captions, and validate cue dispatch,
  transitions, budgets, and accessibility behavior.
- P8.13 Interaction feedback polish pass. Inventory movement, interact,
  dialogue advance, quest-object use, inventory, map/quest log, pause/settings,
  reward pickup, unavailable action, objective complete, and zone transition.
  Define feedback states, add budget-safe VFX/icon/animation/audio cues through
  content/audio/theme data, improve UI feedback, preserve keyboard/screen-reader
  flows, add deterministic and Playwright coverage, and capture representative
  success/unavailable/objective/reward/world-change evidence.
- P8.14 Environmental storytelling pass. Create a matrix for each quest-bible
  slice covering philosophical question, visible obstacle, clue, reward/world
  change, next hook, recurring joke, and needed assets/ambience. Add before/after
  world-state variants driven by quest flags. Use specific Paris details such as
  cafe terrace rituals, metro signage, RATP control logic, gallery labels,
  strike placards, quais music clutter, Catacombes memory markers, and Bois de
  Vincennes party traces. Keep Stalingrad comedy aimed at systems and pigeon
  misunderstanding, not people as hazards or targets. Validate variants, saves,
  screenshots, and accessibility text.
- P8.15 Post-asset performance profiling and optimization pass. Define a route
  covering startup, transitions, dense city/cafe, metro/Stalingrad, Bois de
  Vincennes, Catacombes, Marais, quais, Republique strike, UI-heavy play, and
  save/load return. Extend debug/e2e performance state if needed, profile before
  optimizing, record desktop/mobile evidence and production budgets, then fix
  highest-impact measured bottlenecks. Prefer atlas regrouping, lazy loading,
  density tiers, frame trimming, reused props, and measured animation reduction.
  Add regression checks and PR notes listing remaining hot spots.
- P8.17 `BootScene.ts` context split and runtime modularization. Audit current
  `BootScene.ts` responsibilities and identify stable extraction seams for
  asset loading, zone setup, quest/event wiring, UI/accessibility publishing,
  ambient actors, and debug/e2e state. Extract one responsibility at a time into
  typed runtime or scene-helper modules while preserving saves, debug state,
  Playwright selectors, first-playable behavior, and data-driven boundaries.
  Validate each extraction with targeted unit tests where possible plus core
  browser smoke flow and screenshots when UI/gameplay framing changes.

## Completed Summary

- P0-P2 Foundation, core prototype, and modular systems. Established the
  Phaser/TypeScript architecture, npm/Vite/Vitest/ESLint/Playwright stack,
  branch/PR workflow, base docs, content/theme/audio/save/player/equipment
  contracts, first playable Paris street movement prototype, quest/dialogue and
  save/load loop, data-driven content loading, replaceable theme/audio packs,
  player customization, inventory, and content validation tests.
- P3 Game feel and pixel-art presentation. Added readable HUD, quest log,
  inventory, dialogue, map, pause/settings UI, city/metro/restaurant/nature
  slices, story arc, movement/audio polish, accessibility settings, cohesive
  pixel-art direction/assets/UI skin, art review checklist, and screenshots in
  `docs/review/p3-graphics/`.
- P4 Production foundations. Added browser smoke tests, performance budgets,
  accessibility review and keyboard playthrough checks, localization pipeline,
  package-only release workflow, and content authoring guidance.
- P5 Adventure and quest design. Created `docs/paris-quest-bible.md`,
  repeatable short-session quest structure, philosophical and tone guidance,
  quest review checklist, generic quest runtime, Crumb Courier compatibility,
  Table Republic slice, remaining quest-bible vertical slices, and visual-branch
  coordination notes. Detailed architecture is governed by ADR `0007`, ADR
  `0008`, and ADR `0010`.
- P6 Pixel-art asset workflow through the first external runtime passes.
  Established source/processed/atlas/license folders, project/commercial
  approval split, generated-asset fallback policy, owner review docs, 32rogues
  crop workflow, quest-by-quest reuse plan, atlas groups, safe decorative
  runtime wiring, deterministic local atlas packing, first packed-atlas runtime
  group, imported and wired CraftPix batches 1 and 2 for this personal
  non-commercial project, kept held/rejected/generated assets out of gameplay,
  added the visual asset import guide, and removed generated processed art from
  runtime eligibility. Key docs: `docs/ART_DIRECTION.md`,
  `docs/PIXEL_ART_RULES.md`, `docs/ASSET_PIPELINE.md`,
  `docs/P6_QUEST_ASSET_REUSE_PLAN.md`,
  `docs/P6_32ROGUES_CROP_BATCH_PLAN.md`,
  `docs/P6_32ROGUES_CROP_REVIEW.md`, `docs/EXTERNAL_ASSET_IMPORTS.md`,
  `docs/EXTERNAL_ASSET_WANTED_LIST.md`, and
  `VISUAL_ASSET_IMPORT_GUIDE.md`. Key ADRs: ADR `0009`, ADR `0012`, and ADR
  `0013`.
- P7 Player behavior testing. Added report template/index, completed
  fresh-player, roaming, interaction, quest-abuse, UI-heavy, save/load,
  accessibility, viewport/device, performance-feel, and content-consistency
  playthroughs; fixed high-risk findings; converted repeated risks into
  automated coverage; and recorded the 2026-06-23 pass in
  `docs/testing/player-behavior/2026-06-23-fresh-player.md`.
- P8 Production readiness follow-up. Completed portrait UI readability, DOM
  accessibility mirror, generic quest `play-cue` effect handling, asset-loading
  headroom, full quest-bible no-debug smoke, and obsolete comment/code audit.
  Evidence:
  `docs/testing/player-behavior/2026-06-23-p8-production-readiness.md`,
  `docs/testing/accessibility.md`, ADR `0014`, and focused tests under
  `tests/e2e/` and `tests/unit/`.
- P8.7 Animated ambient actor pass. Added the ambient actor contract, asset
  import, runtime animation support, content actor metadata, reduced-motion
  behavior, Stalingrad tone review, and first per-quest ambient actor roster.
  Evidence: ADR `0015` and `docs/review/p8-7-ambient-actors/`.
- P8.16 Agent documentation context compression. Compressed `AGENTS.md`,
  accepted ADRs, and mostly agent-facing authoring, asset, performance,
  testing, contract, and contribution docs while preserving workflow, security,
  GitHub identity, modularity, quest tone, asset approval, and validation gates.
  Evidence: `docs/review/p8-16-agent-doc-compression/`.

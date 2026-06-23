# TODO.md

Ranked roadmap for the Paris pigeon 2.5D browser game.

## Active TODO

No active TODO items are open on `main`.

When new work is incomplete or blocked, add an unchecked item here with the
current status, remaining work, relevant files or branches, validation already
run, known blockers, and the next concrete step.

## Completed Roadmap Summary

Detailed implementation history lives in git, pull requests, ADRs, and the
focused docs referenced below. Keep this section compact; add new unchecked
items under `Active TODO` instead of expanding old completed subtasks.

- [x] P0-P2 Foundation, core prototype, and modular systems. Established the
  Phaser/TypeScript architecture, npm/Vite/Vitest/ESLint/Playwright stack,
  branch/PR workflow, base docs, content/theme/audio/save/player/equipment
  contracts, first playable Paris street movement prototype, quest/dialogue and
  save/load loop, data-driven content loading, replaceable theme/audio packs,
  player customization, inventory, and content validation tests.
- [x] P3 Game feel and pixel-art presentation. Added readable HUD, quest log,
  inventory, dialogue, map, pause/settings UI, city/metro/restaurant/nature
  slices, story arc, movement/audio polish, accessibility settings, cohesive
  pixel-art direction/assets/UI skin, art review checklist, and screenshots in
  `docs/review/p3-graphics/`.
- [x] P4 Production foundations. Added browser smoke tests, performance budgets,
  accessibility review and keyboard playthrough checks, localization pipeline,
  package-only release workflow, and content authoring guidance.
- [x] P5 Adventure and quest design. Created `docs/paris-quest-bible.md`,
  repeatable short-session quest structure, philosophical and tone guidance,
  quest review checklist, generic quest runtime, Crumb Courier compatibility,
  Table Republic slice, remaining quest-bible vertical slices, and visual-branch
  coordination notes. Detailed architecture is governed by ADR `0007`, ADR
  `0008`, and ADR `0010`.
- [x] P6 Pixel-art asset workflow through the first external runtime passes.
  Established source/processed/atlas/license folders, project/commercial
  approval split, generated-asset fallback policy, owner review docs, 32rogues
  crop workflow, quest-by-quest reuse plan, atlas groups, safe decorative runtime
  wiring, deterministic local atlas packing, first packed-atlas runtime group,
  imported and wired CraftPix batches 1 and 2 for this personal non-commercial
  project, kept held/rejected/generated assets out of gameplay, added the visual
  asset import guide, and removed generated processed art from runtime
  eligibility. Key docs: `docs/ART_DIRECTION.md`, `docs/PIXEL_ART_RULES.md`,
  `docs/ASSET_PIPELINE.md`, `docs/P6_QUEST_ASSET_REUSE_PLAN.md`,
  `docs/P6_32ROGUES_CROP_BATCH_PLAN.md`,
  `docs/P6_32ROGUES_CROP_REVIEW.md`, `docs/EXTERNAL_ASSET_IMPORTS.md`,
  `docs/EXTERNAL_ASSET_WANTED_LIST.md`, and
  `VISUAL_ASSET_IMPORT_GUIDE.md`. Key ADRs: ADR `0009`, ADR `0012`, and ADR
  `0013`.
- [x] P7 Player behavior testing. Added report template/index, completed
  fresh-player, roaming, interaction, quest-abuse, UI-heavy, save/load,
  accessibility, viewport/device, performance-feel, and content-consistency
  playthroughs; fixed high-risk findings; converted repeated risks into
  automated coverage; and recorded the 2026-06-23 pass in
  `docs/testing/player-behavior/2026-06-23-fresh-player.md`.
- [x] P8 Production readiness follow-up. Completed portrait UI readability, DOM
  accessibility mirror, generic quest `play-cue` effect handling, asset-loading
  headroom, full quest-bible no-debug smoke, and obsolete comment/code audit.
  Evidence: `docs/testing/player-behavior/2026-06-23-p8-production-readiness.md`,
  `docs/testing/accessibility.md`, ADR `0014`, and focused tests under
  `tests/e2e/` and `tests/unit/`.

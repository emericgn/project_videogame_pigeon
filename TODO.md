# TODO.md

Ranked roadmap for the Paris pigeon 2.5D browser game.

## P0 Foundation

- [x] P0.1 Create ADR `0001` choosing the browser game engine and architecture.
- [x] P0.2 Define the first playable spec: scope, controls, camera, win condition,
  and one Paris city quest.
- [x] P0.3 Initialize the private GitHub repo workflow: branches, PR template, issue
  labels, CODEOWNERS if useful.
- [x] P0.4 Add project stack after ADR: package manager, dev server, build, tests,
  lint, typecheck, and CI.
- [x] P0.5 Create base docs: `README.md`, `docs/specs/`, `docs/adr/`, asset policy,
  and contribution workflow.
- [x] P0.6 Define data contracts for content packs, visual themes, audio themes,
  player customization, equipment, and save files.
- [x] P0.7 Document coding style guidelines with 4-space indentation for new
    and edited files.

## P1 Core Prototype

- [x] P1.1 Implement a minimal 2.5D movement prototype with camera follow.
- [x] P1.2 Build a small Paris street slice with collisions and depth sorting.
- [x] P1.3 Add player pigeon controller, idle/walk/fly-hop animation states, and
  interaction prompts.
- [x] P1.4 Implement quest state: accept, progress, complete, reward.
- [x] P1.5 Add dialogue with a funny NPC and one short fetch/delivery quest.
- [x] P1.6 Add save/load for position, quest state, appearance, and equipment.

## P2 Modular Systems

- [x] P2.1 Load story and quest content from data, not engine code.
- [x] P2.2 Load replaceable visual theme packs from manifests.
- [x] P2.3 Load music, ambience, and sound effects through audio theme mappings.
- [x] P2.4 Add player appearance customization: body, feathers, accessory slots.
- [x] P2.5 Add equipment inventory with wearable and usable item types.
- [x] P2.6 Add content validation tests for malformed packs and missing assets.

## P3 Game Feel

- [x] P3.1 Design UI patterns inspired by strong 2.5D games: readable HUD, quest log,
  inventory, dialogue, map, and pause menu.
- [x] P3.2 Create three playable zone slices: city, metro, restaurant, and nature.
- [x] P3.3 Expand the Paris story arc with recurring jokes, memorable NPCs, and
  escalating pigeon-sized stakes.
- [x] P3.4 Add movement polish: shadows, parallax, depth cues, transitions, and
  responsive input.
- [x] P3.5 Add audio polish: main theme, zone ambience, interaction sounds, and
  quest stingers.
- [x] P3.6 Add settings: controls, volume, subtitles, language, and reduced motion.
- [x] P3.7 Define a premium pixel-art visual direction for the 2.5D Paris zones,
  inspired by top-tier adventure game presentation without copying protected
  assets, layouts, names, or trademarked style.
- [x] P3.8 Replace prototype visuals with cohesive pixel-art visual theme assets for
  streets, metro, restaurants, cafe terrasses, nature, crowds, props, and quest
  landmarks.
- [x] P3.9 Improve visual depth with layered scenery, pixel-consistent lighting,
  richer palettes, readable shadows, parallax, atmospheric detail, and clear
  foreground/background separation.
- [x] P3.10 Add expressive pixel-art animation polish for the pigeon, NPCs, crowds,
  equipment, props, object interactions, and quest feedback moments.
- [x] P3.11 Bring HUD, dialogue, quest markers, map, inventory, and pause UI into the
  same pixel-art skin while keeping text legible and controls readable.
- [x] P3.12 Create an art review checklist covering charm, readability, animation
  feel, modular visual-theme boundaries, asset originality, and performance
  budget impact.
- [x] P3.13 Capture current pixel-art gameplay screenshots in
  `docs/review/p3-graphics/` so the proposed graphics direction can be reviewed
  across zones and core UI panels.

## P4 Production

- [x] P4.1 Add browser smoke tests for loading, starting, saving, and completing a
  quest.
- [x] P4.2 Add performance budgets for asset size, load time, and frame rate.
- [x] P4.3 Add accessibility review and keyboard-only playthrough checks.
- [x] P4.4 Add localization pipeline for story, UI, and item text.
- [x] P4.5 Add release packaging and deployment workflow after an ADR.
- [x] P4.6 Build a content authoring guide for future agent-created stories, themes,
  zones, equipment, and music.

## P5 Adventure And Quest Design

- [x] P5.1 Build a Paris quest bible for future content packs covering Bois de
  Vincennes free party techno/dub, the Catacombes, a Le Marais cafe with
  fashionistas and an art gallery, les quais de Seine with a fanfare band,
  Stalingrad metro station with crackheads, Le Metro with RATP controllers,
  Parisian streets with restaurants and cafe terrasses, and a large French
  strike against the president.
- [x] P5.2 Define a repeatable quest outline for agents: arrival, player goal,
  visible obstacle, active challenge, clue or hint, reward or world-state
  change, and next hook.
- [x] P5.3 Design each quest around one philosophical question, such as the meaning
  of life, freedom, good and bad, truth, justice, death, success, or what can
  really be known.
- [x] P5.4 Keep Paris writing specific and lived-in without relying on postcard
  cliches; comedy should come from pigeon-scale misunderstandings, local
  absurdity, social rituals, and surprising consequences.
- [x] P5.5 Require short-session quest designs with clear objectives, readable
  interaction targets, limited backtracking, and visible feedback after every
  important action.
- [x] P5.6 Add a quest review checklist for content packs covering tone, active
  gameplay, clue quality, world-state changes, localization readiness, and
  validation against the content-pack contracts.
- [x] P5.7 Add a generic multi-quest runtime for objective progress, quest flags,
  rewards, and simple content-pack effects.
- [x] P5.8 Keep `crumb_courier` working through the generic quest path or a
  compatibility wrapper so existing saves, tests, HUD, and e2e flows keep
  passing.
- [x] P5.9 Implement `street_terrasses_table_republic` from
  `docs/paris-quest-bible.md` as the first playable quest-bible vertical slice.
- [x] P5.10 Use existing or placeholder visuals for the first quest implementation so
  concurrent graphical-update branches can skin the quest later without merge
  pressure.
- [x] P5.11 Keep quest text, dialogue, interactables, rewards, world-state changes,
  and music cues in content-pack data rather than scene-specific runtime code.
- [x] P5.12 Add tests for generic quest transitions, reward-once behavior, save/load
  with multiple quests, malformed content references, and browser smoke progress
  through the new terrace quest.
- [x] P5.13 Create the rest of the quest-bible playable quests as content-pack
  vertical slices with placeholder-safe visuals, runtime/save/debug wiring, and
  focused tests that preserve the modular quest boundaries from ADR `0007` and
  ADR `0008`.
  - [x] Implement `bois_de_vincennes_free_party`.
  - [x] Implement `catacombes_bass_below`.
  - [x] Implement `cafe_marais_gallery_gaze`.
  - [x] Implement `river_quais_fanfare_signal`.
  - [x] Implement `stalingrad_crumb_constitution`.
  - [x] Implement `ratp_controller_checkpoint`.
  - [x] Implement `republique_president_strike`.
- [x] P5.14 Coordinate with active graphical branches before changing visual theme
  assets, final sprites, broad zone art, or pixel-art quest markers.
  - 2026-06-23 read-only coordination audit: no active unmerged graphical
    branch blocks visual-theme assets, final sprites, broad zone art, or
    pixel-art quest markers. `origin/p6-crops-atlases-runtime` and
    `origin/p6-remaining-agent-todos` are merged into `origin/main`;
    `origin/codex/p3-pixel-art-implementation` and
    `origin/p6-external-asset-imports` are stale cherry-equivalent refs, not
    active work. Future visual changes remain constrained by P6.5.2, P6.6,
    P6.8.1, P6.9, ADR `0009` and ADR `0012`, the atlas selection files, and
    `docs/P6_QUEST_ASSET_REUSE_PLAN.md`.

## P6 Pixel-Art Asset Workflow

Keep this section owner-readable. Detailed history for the generated P6.22 and
P6.23 draft packs lives in `docs/P6_ASSET_PACKS.md`; those generated assets are
now fallback material behind artist-curated external packs.

Remaining P6 work should be tackled in this order: finish the quest-by-quest
reuse decisions in P6.6, consolidate the next safe runtime target in P6.6.9,
make one small runtime replacement pass in P6.8.1, then build real packed atlas
output in P6.9. Do not move rejected or held assets into gameplay, and keep
every runtime change backed by manifest or atlas metadata, debug/e2e visibility,
and performance checks.

- [x] P6.1 Keep asset safety rules and folders in place. This means
  `assets/source`, `assets/processed`, `assets/atlases`,
  `assets/licenses/asset_manifest.json`, `assets/licenses/ATTRIBUTION.md`,
  `docs/ART_DIRECTION.md`, `docs/PIXEL_ART_RULES.md`,
  `docs/ASSET_PIPELINE.md`, and `docs/ASSET_TODO.md` exist and remain the
  source of truth.
- [x] P6.2 Use existing curated artist packs first. Imported the first approved
  batch from the attached archives into `assets/source/external` and
  `assets/processed`, with environment, cave, forest, trap, UI, VFX, creature,
  and item candidates documented in `docs/EXTERNAL_ASSET_IMPORTS.md`.
- [x] P6.3 Track project-use approval separately from commercial approval. ADR
  `0012` adds `approved_for_project_use`, `project_use_scope`, and
  `owner_approval_reference`; this non-commercial project can use
  project-approved assets, while commercial release checks still require
  `approved_for_commercial_use`.
- [x] P6.4 Keep generated assets only as fallback. Existing generated player,
  quest, environment, UI, VFX, and puzzle drafts remain in the manifest as
  archived fallback material, but generated packs stay unwired unless they are
  explicitly reviewed and re-approved.
- [x] P6.5 Owner visual review. Decide which imported assets fit now, which are
  conditional, and which should stay on hold; record the results in
  `docs/P6_QUEST_ASSET_REUSE_PLAN.md`. Do not wire any asset into gameplay from
  this review alone.
- [x] P6.5.1 Exact cell/crop review. Selected promoted cells/frames for
  conditional sheets and recorded hold/reject decisions in
  `assets/atlases/paris_paper_cutout/asset-selections.json`; no rejected or
  hold asset is wired into runtime.
- [x] P6.5.2 Create derivative cropped PNGs for promoted 32rogues cells when a
  quest needs them in-scene. Use the exact rectangles from
  `asset-selections.json`, add derivative manifest entries, and keep
  32rogues assets project-approved only unless commercial approval is rechecked.
  - [x] P6.5.2.1 Prepare the crop batch plan. Read
    `assets/atlases/paris_paper_cutout/asset-selections.json`, list only
    `promote` entries that need standalone game-ready PNGs, group them by
    source sheet and target processed folder, and explicitly exclude every
    `hold` or `reject` entry. Plan recorded in
    `docs/P6_32ROGUES_CROP_BATCH_PLAN.md`.
  - [x] P6.5.2.2 Create deterministic derivative PNGs for the selected crop
    batch. Preserve pixel edges and transparency, use lowercase kebab-case
    filenames, store derivatives under the right `assets/processed/*` folder,
    and do not wire the cropped assets into gameplay in the crop PR. The first
    22-crop batch was generated by
    `scripts/assets/crop_32rogues_derivatives.js`.
  - [x] P6.5.2.3 Update provenance for each derivative crop. Add manifest
    entries that point back to the source sheet, mark `modified: true`,
    describe the crop rectangle, keep `approved_for_project_use: true`, and
    keep `approved_for_commercial_use: false` unless commercial rights are
    reverified. Manifest provenance was added for all 22 derivative crops.
  - [x] P6.5.2.4 Validate and visually review the crop batch. Run the asset
    validator, compare crop output against the recorded rectangles, confirm
    mobile readability, and document any crops that should return to `hold`.
    Review recorded in `docs/P6_32ROGUES_CROP_REVIEW.md`; no crop returned to
    `hold`.
- [x] P6.6 Execute imported-asset reuse decisions for each quest without runtime
  wiring. Close this parent only after P6.6.1-P6.6.8 each record exact candidate
  asset IDs, held or rejected candidates, missing bespoke art, the next
  visual-theme target, and validation notes in
  `docs/P6_QUEST_ASSET_REUSE_PLAN.md`, and P6.6.9 names the first safe P6.8.1
  runtime replacement pass. If a subtask changes asset eligibility or atlas
  membership, update `asset-selections.json`, `atlas-groups.json`, and the
  manifest together.
- [x] P6.6.0 Plan one imported-asset reuse subtask for each quest. Record the
  per-quest reuse plan in `docs/P6_QUEST_ASSET_REUSE_PLAN.md`, use imported
  assets before generated drafts, and keep all runtime wiring behind review and
  atlas gates.
- [x] P6.7 Build atlas groups for reviewed assets. Added atlas groups in
  `assets/atlases/paris_paper_cutout/atlas-groups.json` for forest,
  catacombes, metro, UI, and VFX using only `approved_for_project_use` PNGs.
  The earlier generated `player` group was retired by P6.12.
- [x] P6.8 Wire selected assets into runtime safely. The default visual theme
  now preloads selected project-approved assets, exposes them through e2e debug
  state, and adds a few non-collision decorative overlays for reviewed quest
  targets while leaving gameplay collision/progression data-driven.
- [x] P6.8.1 Replace more procedural quest visuals with selected assets
  incrementally. Completed the first pass for `bois_vincennes_night_clearing`
  from the `forest` atlas group: `bois-de-vincennes-forest-tileset-32x32`,
  `bois-de-vincennes-forest-rocks-124x124-sheet`,
  `bois-de-vincennes-forest-leaves-32x32-sheet`,
  `bois-de-vincennes-forest-tree-1`, `bois-de-vincennes-forest-tree-2`, and
  `bois-de-vincennes-forest-tree-3`. Generated Bois quest-pack assets remain
  procedural fallbacks, and held/rejected assets stay out of runtime wiring.
  - [x] P6.8.1.1 Chose the Bois forest decoration slice named by P6.6.9 and
    confirmed each selected asset is `approved_for_project_use`.
  - [x] P6.8.1.2 Wired the selected assets as visual-theme data only. Scene
    logic, collision, progression, hit areas, and content-pack quest data remain
    separate from decorative sprite placement.
  - [x] P6.8.1.3 Added focused runtime coverage in unit tests and Playwright so
    selected Bois assets appear in debug/e2e state, existing saves load the
    nature zone, and generated, held, or rejected assets stay absent.
  - [x] P6.8.1.4 Rechecked performance after the pass with build and performance
    budgets; direct PNG loading remains within the existing limits.
  - [x] P6.8.1.5 Recorded visual review evidence in
    `docs/review/p6-8-1-bois-forest/` with desktop and mobile-like screenshots
    showing readable HUD layout and decorative-only forest replacements.
- [x] P6.9 Implement real packed atlas generation after choosing a reviewed
  dependency or deterministic local packer. ADR `0013` accepts a dependency-free
  deterministic local packer and a top-level manifest `atlases[]` traceability
  contract. P6.9.2/P6.9.3 now generate and validate packed atlas PNG/JSON
  outputs for the current `paris_paper_cutout` groups. P6.9.4 switches the
  small commercial-ready `ui` group to `this.load.atlas` while keeping direct
  PNG fallback metadata and debug/e2e visibility. P6.9.5 records commercial
  replacement handling for project-only atlas members.
  - [x] P6.9.1 Decide the atlas packer approach. ADR `0013` chooses a
    deterministic local packer over a new dependency, avoiding lockfile churn and
    dependency lifecycle risk while locking the generated atlas JSON and manifest
    traceability contract.
  - [x] P6.9.2 Implement atlas generation from
    `assets/atlases/paris_paper_cutout/atlas-groups.json`. Replace or extend the
    placeholder atlas script so it writes deterministic packed PNG and JSON
    outputs to `assets/atlases`, never overwrites source assets, preserves stable
    frame keys, and keeps atlas inputs restricted to `approved_for_project_use`
    assets.
  - [x] P6.9.3 Add atlas validation. Verify every packed frame maps back to a
    manifest entry, atlas dimensions are predictable, JSON is stable across
    repeated runs, missing files fail with clear errors, and project-only assets
    remain identifiable for commercial-release review.
  - [x] P6.9.4 Switch one small runtime group to atlas loading after P6.9.2 and
    P6.9.3 are complete. Prefer `ui` or `vfx` as the first group, keep direct-PNG
    fallbacks, update tests/debug state, and rerun e2e plus performance budgets
    before expanding to more groups.
  - [x] P6.9.5 Keep a commercial-release replacement list for project-only atlas
    members. The exact per-atlas replacement lists are recorded in
    `assets/licenses/asset_manifest.json` as `project_use_only_asset_ids`, with
    atlas docs pointing commercial release work to reverify rights, replace
    those assets, or exclude affected groups.
- [x] P6.10 Import and wire the owner-approved CraftPix batch1 packs for this
  personal non-commercial project without changing quest logic, collision, or
  packed-atlas status.
  - [x] P6.10.1 Use subagents to inventory the trees/bridges/roads packs,
    UI/glassblower/crystal packs, and ruins/cursed/undead packs in parallel.
    Record duplicate road archive handling, embedded license/readme evidence,
    source-page/source-folder recommendations, and tone-risk holds.
  - [x] P6.10.2 Add deterministic import coverage in
    `scripts/assets/import_craftpix_batch1_assets.js`, copy only selected PNGs
    into `assets/source/external` and `assets/processed`, and update manifest
    provenance with project-use approval, source archive members, SHA-256 notes,
    and non-commercial/commercial-review separation.
  - [x] P6.10.3 Update review metadata in
    `assets/atlases/paris_paper_cutout/asset-selections.json` and
    `assets/atlases/paris_paper_cutout/atlas-groups.json` so promoted runtime
    assets, atlas-only path candidates, and held/rejected horror, fantasy UI,
    bridge, shadow, and body-horror candidates are explicit.
  - [x] P6.10.4 Wire a small decorative runtime slice through visual-theme data:
    two Bois tree accents, Catacombes bone/crystal accents, a Marais plinth glow,
    and a Republique rubble accent. Keep broad road/bridge/UI/cursed-land sheets
    imported as reviewed candidates only.
  - [x] P6.10.5 Update docs and focused tests for the batch. Validation includes
    asset manifest checks, visual-theme unit coverage, browser debug-state
    coverage for placed assets, build, and performance budgets.
- [x] P6.11 Create a root-level human-readable visual asset import guide for the
  project owner. Document what to produce, where raw source files, processed
  runtime files, license evidence, attribution, manifest entries, optional atlas
  metadata, and visual-theme wiring belong; include blocked asset types and
  validation commands. Implemented in `VISUAL_ASSET_IMPORT_GUIDE.md`.
- [x] P6.12 Keep gameplay/runtime art external-only while generated art remains
  archived fallback material.
  - [x] P6.12.1 Audit the active visual theme, atlas groups, and manifest for
    generated assets that are still runtime-eligible. The only approved generated
    runtime candidates were `player-idle-32x48`, `player-run-32x48-sheet`, and
    `player-attack-sword-64x64-sheet`.
  - [x] P6.12.2 Remove generated player PNGs from the default visual theme and
    rely on the existing procedural pigeon renderer until an imported or
    owner-approved external player pack is selected.
  - [x] P6.12.3 Retire generated player assets and the generated `player` atlas
    group from project-use approval and atlas eligibility while leaving the files
    archived for provenance and fallback review.
  - [x] P6.12.4 Add regression coverage proving the default runtime visual theme
    uses no generated manifest assets and that imported external assets remain
    the active raster art path.
- [x] P6.13 Remove generated processed art and record missing external
  replacements.
  - [x] P6.13.1 Removed generated processed PNGs from `assets/processed` so
    low-quality generated backgrounds, player sheets, quest sheets, UI, VFX,
    puzzle, prop, enemy, and tileset drafts no longer sit in the game-ready
    asset tree.
  - [x] P6.13.2 Removed generated asset entries from
    `assets/licenses/asset_manifest.json`, deleted stale generated
    `player-atlas` outputs, and removed raw generated source/provenance files
    from `assets/source/generated`.
  - [x] P6.13.3 Added `docs/EXTERNAL_ASSET_WANTED_LIST.md` as the
    owner-facing list of external art packs/assets to find for missing
    backgrounds, player sprites, quest objects, social obstacles, UI, VFX, and
    zone dressing.
  - [x] P6.13.4 Added regression coverage so generated processed art, generated
    manifest entries, and stale generated atlas outputs cannot quietly return.

### P6 Quest Asset Reuse Subtasks

Close each P6.6.x item by updating `docs/P6_QUEST_ASSET_REUSE_PLAN.md` with the
exact approved asset IDs, conditional or held IDs, missing bespoke art, the first
safe P6.8.1 runtime target, and validation run. Do not wire gameplay assets from
these subtasks unless the subtask is explicitly promoted into P6.8.1 work.

- [x] P6.6.1 `bois_de_vincennes_free_party`: finalize the reuse packet around
  `bois-de-vincennes-forest-tileset-32x32`, forest rocks, leaves, and tree
  1/2/3 as the first-safe set. Decide whether 32rogues puppy, boar, mallard,
  swan, bread, and dust candidates stay conditional or become future runtime
  targets. Keep missing speaker stacks, cables, battery crates, flour markings,
  `bass_crumb_map`, skull-sticker grate, party lights, and bass-pulse/route UI
  on the bespoke-art list.
- [x] P6.6.2 `catacombes_bass_below`: finalize the reuse packet around
  `catacombes-cave-tileset-32x32`, cave decorations, cave minerals, and promoted
  undead/mineral icons. Decide whether Foozle hazards or dust frames are needed
  for readable puzzle feedback. Keep missing municipal workers, warning-sign
  hazards, candle/signboard states, skull-plaque shadow-arrow states, exact
  `bone_permit_fragment`, and parallax layers on the bespoke-art list.
- [x] P6.6.3 `cafe_marais_gallery_gaze`: finalize the reuse packet around
  interior floor/wall atlases plus 32rogues baker, scholar, elderly pedestrian,
  cat, book, and small clue candidates. Keep CraftPix cyber icons conditional
  unless the clue UI needs them. Keep missing cafe props, gallery props, red
  ribbon, bespoke NPCs, and social-stealth player poses on the bespoke-art list.
- [x] P6.6.4 `river_quais_fanfare_signal`: finalize the reuse packet around
  generic isometric jumpstart blockouts, interior atlas pieces, and 32rogues
  seagull, mallard, swan, page, score, and shopkeep candidates. Keep dust VFX
  conditional for page flutter only. Keep missing fanfare instruments, musicians,
  sheet-music states, boat/river backgrounds, bouquinistes, benches, cyclist
  markings, and Seine parallax on the bespoke-art list.
- [x] P6.6.5 `street_terrasses_table_republic`: finalize the reuse packet around
  interior atlases for facade/terrace blockouts plus 32rogues cat, dog, puppy,
  baker, bread, bottle, coin, and table-marker candidates. Keep dust conditional
  for chair-lane hop feedback. Keep missing Paris street pavement, tables/chairs,
  chalkboards, umbrellas, heaters, scooters, servers, inspectors, trays, table
  numbers, strike steward/diners, and terrace-specific player poses on the
  bespoke-art list.
- [x] P6.6.6 `stalingrad_crumb_constitution`: finalize the reuse packet around
  interior atlas station blockouts, CraftPix cyber icons 01/08/33, 32rogues rat,
  elderly-man, scroll, and water-bottle candidates, and optional dust feedback.
  Keep icon 19 rejected unless a future owner review reverses the tone risk.
  Keep missing ticket machines, broken screens, benches, railings, platform edge,
  corridor reveal, route-scrap states, crowd variants, and cleaner-spray VFX on
  the bespoke-art list.
- [x] P6.6.7 `ratp_controller_checkpoint`: finalize the reuse packet around
  interior atlas corridor blockouts, CraftPix cyber icons 01/08/33, 32rogues rat,
  elderly-man, scroll, coin-stack, and water-bottle candidates. Keep icon 19 out
  unless tone review explicitly approves it. Keep missing validator, ticket gate,
  queue lane, cones, route tags, bottle-cap tickets, controller/commuter
  line-of-sight silhouettes, metro parallax, and social-stealth player poses on
  the bespoke-art list. Avoid protected RATP logos or baked text.
- [x] P6.6.8 `republique_president_strike`: finalize the reuse packet around
  32rogues shopkeep, elderly pedestrian, page, placard-like items, CraftPix cyber
  route/checkpoint icons, dust VFX, and generic plaza blockout candidates. Keep
  missing civic plaza, banner ropes, barriers, scooters, union balloons, snack
  stand, signal cart, crowd bands, opened route, protest backgrounds, and
  strike-specific player poses on the bespoke-art list.
- [x] P6.6.9 Consolidate the next-runtime-pass queue after P6.6.1-P6.6.8.
  Update `docs/P6_QUEST_ASSET_REUSE_PLAN.md` with one recommended P6.8.1 target,
  two deferred alternatives, exact asset IDs, required manifest/atlas updates,
  expected debug/e2e assertions, screenshot needs, and performance-budget risk.
  This is a planning handoff only; runtime wiring still belongs in P6.8.1.

## P7 Player Behavior Testing

Run P7 after the current `main` build is playable and any active visual/runtime
branch is either merged or explicitly scoped out. Each manual task should leave a
dated report or PR note with commit SHA, browser, viewport, controls used, save
state or quest phase, console errors, screenshots when useful, findings, and
follow-up automated coverage candidates. Run P7.0 first, use P7.1-P7.10 to
collect evidence, use P7.11 to normalize findings, use P7.12 for automation, and
finish with P7.13 so roadmap follow-up is not left only in report prose. Before
the first manual pass, run or explicitly record why skipping `npm run build`,
`npm run test:e2e`, and `npm run performance:budgets` is acceptable.

- [x] P7.0 Create a player-behavior test report template under
  `docs/testing/player-behavior/`. Add an index README and
  `report-template.md` with sections for build SHA, branch or PR, browser/version,
  viewport, controls, route, save state, quest phase, screenshots, console
  errors, findings, severity, owner action, and follow-up Playwright/unit
  coverage.
- [x] P7.1 Run a fresh-player browser playthrough from first load to quest
  completion, using only normal movement, prompts, dialogue, inventory, map,
  pause, and restart actions. Record the exact quest route and whether the
  player can complete a session without debug shortcuts. Store the first report
  as `docs/testing/player-behavior/YYYY-MM-DD-fresh-player.md`.
- [x] P7.2 Stress-test free roaming before, during, and after quests: walk map
  edges, collide with props, revisit zones, idle, spam movement keys, and
  confirm the camera never exposes void space or traps the player. Record any
  stuck positions as coordinates, quest phase, and reproduction steps.
- [x] P7.3 Test interaction behavior like a curious player: approach every
  visible NPC, prop, quest item, zone exit, and flavor object from multiple
  directions and verify prompts, dialogue, and disabled states stay consistent.
  Separate blocker bugs from polish or missing-flavor findings.
- [x] P7.4 Test quest order abuse: try returning early, collecting objectives
  before acceptance, repeating completed interactions, reloading at every quest
  phase, and confirming rewards are not duplicated. Convert duplicated rewards
  or soft locks into deterministic tests before closing this item.
- [x] P7.5 Test UI-heavy play: open and close quest log, inventory, map, pause,
  settings, completion, and restart flows repeatedly while moving or standing
  near interactables. Record focus loss, overlapping panels, unreadable text, or
  controls that stop responding.
- [x] P7.6 Test save/load resilience through browser reloads at normal player
  moments: before accepting, after accepting, after collecting items, after
  changing settings, after completing, and after restarting. Record the storage
  state and whether old saves still normalize correctly.
- [x] P7.7 Test accessibility player paths: keyboard-only play, subtitles
  on/off, reduced motion on/off, readable text, no overlapping panels, and no
  required audio-only information. Compare findings against
  `docs/testing/accessibility.md` and existing Playwright coverage.
- [x] P7.8 Test browser/device coverage with direct play sessions at desktop and
  mobile-like viewport sizes, including focus loss, tab reload, resized window,
  and canvas refocus. Cover at least a desktop browser viewport, the 960 x 540
  game viewport expectation, and a 375 x 667 mobile-like viewport; record exact
  viewport sizes and browser versions.
- [x] P7.9 Test performance feel during real play: long roaming, repeated UI
  opens, quest completion, zone transitions, and animation-heavy moments while
  watching for frame drops, stutter, input lag, or memory-like degradation. Pair
  subjective notes with debug FPS state or `npm run performance:budgets` when
  the issue is reproducible.
- [x] P7.10 Test content consistency as a player would notice it: objective
  text, dialogue, rewards, inventory labels, map text, localization fallback,
  sound cues, and world-state feedback all match the current quest state. Note
  content-pack file IDs for any mismatch.
- [x] P7.11 Record every issue found with exact reproduction steps,
  browser/viewport, save state or quest phase, console errors, screenshots when
  useful, and whether the bug blocks a complete playthrough. Keep a normalized
  findings table in the dated report, and add blocking or repeated issues back
  to `TODO.md` under the relevant P-section before handoff.
- [x] P7.12 Convert repeated or high-risk manual findings into deterministic
  Playwright or unit coverage once the real-player scenario is understood.
  Prefer Playwright for player-path regressions and unit tests for quest,
  save/load, content validation, or asset-selection logic.
- [x] P7.13 Close each player-behavior pass with roadmap triage. Add or revise
  unchecked `TODO.md` items for blockers, repeated issues, missing assets,
  missing automated coverage, or deferred accessibility/performance work; include
  the report path, reproduction summary, validation already run, and the next
  concrete owner action. Do not mark the overall P7 section complete until every
  finding is fixed, covered by an automated test, linked to an unchecked TODO
  item, or explicitly recorded as non-blocking with a reason.
  - 2026-06-23 pass recorded in
    `docs/testing/player-behavior/2026-06-23-fresh-player.md`. Fixed high-risk
    restart, UI input queueing, same-position exit priority, viewport overflow,
    e2e focus stability, and post-Crumb active objective issues with browser
    coverage. Remaining observations are non-blocking and recorded in the
    report with reasons.

## P8 Production Readiness Follow-Up

P0-P7 are complete. P8 tracks non-blocking findings from the 2026-06-23
player-behavior pass and the next production-readiness gaps. Work these items in
order, keep PRs small, and keep accepted P0-P7 behavior covered while each item
lands. If an item establishes a durable DOM accessibility contract, raises a
performance budget, adds a dependency, changes save/content contracts, or changes
deployment posture, create or update an ADR before implementation.

- [ ] P8.1 Responsive portrait UI readability pass. Current status: P7-F6 fixed
  horizontal overflow and added e2e viewport containment for `375 x 667`, but
  text remains small. Remaining work: design and implement a compact portrait
  layout for the HUD, prompt, dialogue, quest log, inventory, map, pause, and
  settings without regressing the accepted `960 x 540` game viewport. Relevant
  files: `src/scenes/BootScene.ts`, `src/style.css`,
  `src/localization/firstPlayableLocalization.ts`,
  `tests/e2e/player-behavior.spec.ts`, and `docs/testing/player-behavior/`.
  Validation: capture desktop, `960 x 540`, and `375 x 667` screenshots, then
  run `npm run typecheck`, `npm run lint`, `npm run test:e2e`, and
  `npm run performance:budgets`.
- [ ] P8.2 Semantic accessibility mirror for critical game text. Current status:
  P7-F7 and `docs/testing/accessibility.md` record that screen readers do not
  receive the canvas-rendered HUD, dialogue, quest, inventory, map, or settings
  text. Remaining work: define a read-only DOM/ARIA mirror for current zone,
  active objective, interaction prompt, dialogue, inventory summary, map or panel
  state, pause/settings, and story-relevant subtitles, driven by typed runtime
  state instead of scene mutation. Relevant files: `src/main.ts`,
  `src/scenes/BootScene.ts`, `src/runtime/debugState.ts` or a new runtime UI
  state module, `docs/testing/accessibility.md`, and
  `tests/e2e/accessibility.spec.ts`. Validation: keyboard-only play remains
  covered, screen-reader text is asserted from DOM state, and `npm run test:e2e`
  plus `npm run test` pass.
- [ ] P8.3 Generic quest `play-cue` effect consumption. Current status: P7-F9
  records authored generic quest `play-cue` effects that are not yet consumed by
  scene audio mapping. Remaining work: route generic quest effects through the
  active audio theme runtime, validate cue IDs against the selected audio theme,
  define no-op or debug behavior for unavailable audio files, and add captions
  when a cue carries story or objective information. Relevant files:
  `src/game/genericQuestRuntime.ts`, `src/game/questBibleRuntime.ts`,
  `src/scenes/BootScene.ts`, `src/audio/defaultAudioTheme.ts`,
  `src/runtime/contentValidation.ts`, `docs/contracts/audio-theme.schema.json`,
  and the `src/content/questBible/` slices that author `play-cue` effects.
  Validation: focused unit tests for effect emission and content validation,
  browser smoke coverage for at least one quest-bible cue, then run
  `npm run typecheck`, `npm run lint`, `npm run test`, `npm run test:e2e`, and
  `npm run performance:budgets`.
- [ ] P8.4 Performance headroom and asset loading margin. Current status: P7-F8
  passed but left little initial-load margin: `3.49s <= 3.50s`, with largest
  runtime file `1.48 MiB <= 1.60 MiB`. Remaining work: profile the production
  build, reduce initial payload or request pressure before adding more runtime
  art or audio, and prefer the accepted local atlas pipeline and existing
  fallback metadata over new dependencies. Relevant files:
  `docs/performance-budgets.md`, `scripts/check-performance-budgets.mjs`,
  `src/themes/defaultVisualTheme.ts`,
  `assets/atlases/paris_paper_cutout/atlas-groups.json`,
  `assets/licenses/asset_manifest.json`, and
  `tests/unit/performanceBudgets.test.ts`. Validation: record before/after
  budget numbers, run `npm run build`, `npm run performance:budgets`, and rerun
  browser smoke coverage if loading behavior changes.
- [ ] P8.5 Full quest-bible no-debug route smoke. Current status: P7 completed a
  fresh Crumb Courier route plus Table Republic and quest-bible route checks,
  but no single browser route proves every quest-bible vertical slice can be
  completed in sequence by normal player actions. Remaining work: add or record
  a route from first load through `street_terrasses_table_republic`,
  `bois_de_vincennes_free_party`, `catacombes_bass_below`,
  `cafe_marais_gallery_gaze`, `river_quais_fanfare_signal`,
  `stalingrad_crumb_constitution`, `ratp_controller_checkpoint`, and
  `republique_president_strike`, including save/reload at at least one mid-chain
  phase. Relevant files: `src/content/questBible/`,
  `src/game/questBibleRuntime.ts`, `tests/e2e/playable-loop.spec.ts` or a new
  quest-bible route spec, and `docs/testing/player-behavior/`. Validation:
  Playwright or dated manual report evidence, no debug shortcuts unless clearly
  justified in the report, and `npm run test:e2e` passing.
- [ ] P8.6 Remove legacy or obsolete comments and code. Current status: no
  dedicated cleanup audit has been recorded after the P5-P8 runtime, UI,
  accessibility, audio, and quest-bible changes. Remaining work: search for
  stale comments, obsolete TODO/FIXME notes, unused helpers, unreachable
  branches, redundant compatibility shims, and dead test fixtures; remove or
  rewrite only entries that no longer describe current behavior. Preserve
  documented save compatibility, content-pack contracts, debug/e2e surfaces, and
  ADR-backed boundaries unless the cleanup PR includes the replacement docs and
  tests. Relevant files: start with `src/`, `tests/`, `docs/`, `TODO.md`, and
  accepted ADRs; use TypeScript, ESLint, and targeted `rg` searches to identify
  candidates before editing. Validation: commit the audit notes or PR summary,
  keep behavior changes out of scope unless proven dead by tests, and run
  `npm run typecheck`, `npm run lint`, `npm run test`, plus `npm run test:e2e`
  when runtime, UI, save/load, quest, or browser-facing code changes.

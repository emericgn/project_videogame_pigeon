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
- [ ] P5.14 Coordinate with active graphical branches before changing visual theme
  assets, final sprites, broad zone art, or pixel-art quest markers.

## P6 Pixel-Art Asset Workflow

- [x] P6.1 Accept ADR `0009` for the pixel-art asset workflow: define the raw
  source, processed asset, atlas, license manifest, and attribution boundaries
  that future art work must follow.
- [x] P6.2 Create the asset folder skeleton and license records:
  `assets/source/`, typed `assets/processed/` folders, `assets/atlases/`,
  `assets/licenses/asset_manifest.json`, and `assets/licenses/ATTRIBUTION.md`.
- [x] P6.3 Document the project art direction in `docs/ART_DIRECTION.md`,
  covering 2.5D pixel-art staging, zone palettes, layering, animation, UI,
  readability, performance, and forbidden visual directions.
- [x] P6.4 Document the active legal, style, and naming rules in
  `docs/PIXEL_ART_RULES.md` so agents can review asset provenance, commercial
  use, pixel-grid consistency, manifests, attribution, and stable IDs.
- [x] P6.5 Document the operational asset pipeline in
  `docs/ASSET_PIPELINE.md`: source priority, repository layout, import,
  generation, processing, sprite-sheet, atlas, validation, runtime import, and
  placeholder replacement workflows.
- [x] P6.6 Add the vertical-slice art backlog in `docs/ASSET_TODO.md`, with
  priorities, current statuses, target sizes, and notes for player, enemy,
  VFX, puzzle, environment, and UI assets.
- [x] P6.7 Add initial Node-based asset maintenance helpers under
  `scripts/assets/` for validating processed assets and generating manifest
  placeholder entries without adding new dependency risk.
- [x] P6.8 Add the atlas build placeholder script in
  `scripts/assets/build_asset_atlas.js`: detect Phaser/Vite, prepare
  `assets/atlases/`, explain the planned atlas workflow, and create a TODO
  artifact without mutating processed assets.
- [x] P6.9 Update `TODO.md` and `AGENTS.md` so the roadmap and agent workflow
  expose the P6 asset workflow, always rules, source priority, and avoid list.
- [x] P6.10 Scan existing asset usage and document integration notes: confirm
  current gameplay uses procedural Phaser drawing, list generated/processed
  files, and identify that no raster asset is currently approved or wired.
- [x] P6.11 Create a small generated-original starter draft set for player,
  slime, VFX, UI icons, and puzzle objects; store raw source sheets under
  `assets/source/generated` and exact-size processed PNGs under typed
  `assets/processed` folders.
- [x] P6.12 Populate `assets/licenses/asset_manifest.json` for every processed
  draft asset without overwriting metadata or marking unclear/unreviewed assets
  as commercially approved.
- [x] P6.13 Polish the existing draft player pigeon runtime art: refine the
  idle, run, and attack silhouettes; improve outline, contrast, accessory
  reads, and mobile readability; store the generated source; and approve only
  the generated-original player assets that are safe to wire.
- [x] P6.14 Create first-pass quest-bible environment coverage sheets for the
  full quest list: include Paris street, park/free-party, Catacombes,
  cafe/gallery, Seine quay, metro/Stalingrad, RATP checkpoint, and Republique
  strike tiles/background reads while keeping the drafts unwired.
- [x] P6.15 Create first-pass quest-bible NPC and social-obstacle coverage for
  the same settings, including party crowd, municipal worker, fashionista,
  fanfare musician, server, Stalingrad regular, RATP controller, and strike
  steward silhouettes as draft-only processed assets.
- [x] P6.16 Create first-pass quest-bible puzzle and quest-object coverage for
  the same settings, including bass map, permit fragment, red ribbon, fanfare
  score, table-number marker, route scrap, decoy ticket, and route-tag props.
- [x] P6.17 Create first-pass quest-bible VFX and animation-feedback coverage
  for the same settings, including bass pulse, echo hint, pickup sparkle,
  route cue, ticket stamp, crowd-opening cue, lawful crumb cue, and signal
  burst concepts.
- [x] P6.18 Create first-pass quest-bible UI and quest-marker coverage for the
  same settings, including compact map tags, objective markers, state badges,
  route indicators, and mobile HUD icon concepts as draft-only processed
  assets.
- [x] P6.19 Review provenance, manifest entries, attribution needs, hashes,
  mobile readability, and approval boundaries for this pass; mark only the
  generated-original player runtime assets as commercially approved and leave
  all unreviewed family coverage sheets in draft status.
- [x] P6.20 Wire only approved processed player assets into visual-theme
  manifests and runtime loading paths without loading from `assets/source/` or
  relying on unclear-license placeholders.
- [x] P6.21 Add a small browser smoke check that verifies approved visual-theme
  player asset loading at desktop and mobile-like viewports without treating
  draft family sheets as complete.
- [x] P6.22 Finish remaining required player pose coverage: interact, peck,
  carry, success, hurt/fail, and death/faint sheets with consistent 48 x 64
  pivots, source files, manifest entries, and owner approval gates. Optional
  dash/roll remains reserved for a future movement/combat decision.
- [x] P6.23 Expand the first-pass quest-bible coverage sheets into separated
  draft per-setting asset packs: tiles, props, backgrounds, foregrounds,
  blockers, NPC/social obstacles, quest objects, VFX, UI icons, atlas-group
  plans, and performance budgets for each quest-bible setting.
- [ ] P6.24 Run owner art review on the next finalized asset batch, then update
  `approved_for_commercial_use`, attribution if needed, visual-theme manifests,
  atlas TODOs, browser smoke coverage, and replacement notes only for approved
  processed assets.

## P7 Player Behavior Testing

- [ ] P7.1 Run a fresh-player browser playthrough from first load to quest
  completion, using only normal movement, prompts, dialogue, inventory, map,
  pause, and restart actions.
- [ ] P7.2 Stress-test free roaming before, during, and after quests: walk map
  edges, collide with props, revisit zones, idle, spam movement keys, and
  confirm the camera never exposes void space or traps the player.
- [ ] P7.3 Test interaction behavior like a curious player: approach every
  visible NPC, prop, quest item, zone exit, and flavor object from multiple
  directions and verify prompts, dialogue, and disabled states stay consistent.
- [ ] P7.4 Test quest order abuse: try returning early, collecting objectives
  before acceptance, repeating completed interactions, reloading at every quest
  phase, and confirming rewards are not duplicated.
- [ ] P7.5 Test UI-heavy play: open and close quest log, inventory, map, pause,
  settings, completion, and restart flows repeatedly while moving or standing
  near interactables.
- [ ] P7.6 Test save/load resilience through browser reloads at normal player
  moments: before accepting, after accepting, after collecting items, after
  changing settings, after completing, and after restarting.
- [ ] P7.7 Test accessibility player paths: keyboard-only play, subtitles
  on/off, reduced motion on/off, readable text, no overlapping panels, and no
  required audio-only information.
- [ ] P7.8 Test browser/device coverage with direct play sessions at desktop and
  mobile-like viewport sizes, including focus loss, tab reload, resized window,
  and canvas refocus.
- [ ] P7.9 Test performance feel during real play: long roaming, repeated UI
  opens, quest completion, zone transitions, and animation-heavy moments while
  watching for frame drops, stutter, input lag, or memory-like degradation.
- [ ] P7.10 Test content consistency as a player would notice it: objective
  text, dialogue, rewards, inventory labels, map text, localization fallback,
  sound cues, and world-state feedback all match the current quest state.
- [ ] P7.11 Record every issue found with exact reproduction steps,
  browser/viewport, save state or quest phase, console errors, screenshots when
  useful, and whether the bug blocks a complete playthrough.
- [ ] P7.12 Convert repeated or high-risk manual findings into deterministic
  Playwright or unit coverage once the real-player scenario is understood.

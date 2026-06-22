# TODO.md

Ranked roadmap for the Paris pigeon 2.5D browser game.

## P0 Foundation

- [x] Create ADR `0001` choosing the browser game engine and architecture.
- [x] Define the first playable spec: scope, controls, camera, win condition,
  and one Paris city quest.
- [x] Initialize the private GitHub repo workflow: branches, PR template, issue
  labels, CODEOWNERS if useful.
- [x] Add project stack after ADR: package manager, dev server, build, tests,
  lint, typecheck, and CI.
- [x] Create base docs: `README.md`, `docs/specs/`, `docs/adr/`, asset policy,
  and contribution workflow.
- [x] Define data contracts for content packs, visual themes, audio themes,
  player customization, equipment, and save files.

## P1 Core Prototype

- [x] Implement a minimal 2.5D movement prototype with camera follow.
- [x] Build a small Paris street slice with collisions and depth sorting.
- [x] Add player pigeon controller, idle/walk/fly-hop animation states, and
  interaction prompts.
- [x] Implement quest state: accept, progress, complete, reward.
- [x] Add dialogue with a funny NPC and one short fetch/delivery quest.
- [x] Add save/load for position, quest state, appearance, and equipment.

## P2 Modular Systems

- [x] Load story and quest content from data, not engine code.
- [x] Load replaceable visual theme packs from manifests.
- [x] Load music, ambience, and sound effects through audio theme mappings.
- [x] Add player appearance customization: body, feathers, accessory slots.
- [x] Add equipment inventory with wearable and usable item types.
- [x] Add content validation tests for malformed packs and missing assets.

## P3 Game Feel

- [x] Design UI patterns inspired by strong 2.5D games: readable HUD, quest log,
  inventory, dialogue, map, and pause menu.
- [x] Create three playable zone slices: city, metro, restaurant, and nature.
- [x] Expand the Paris story arc with recurring jokes, memorable NPCs, and
  escalating pigeon-sized stakes.
- [x] Add movement polish: shadows, parallax, depth cues, transitions, and
  responsive input.
- [x] Add audio polish: main theme, zone ambience, interaction sounds, and
  quest stingers.
- [x] Add settings: controls, volume, subtitles, language, and reduced motion.
- [ ] Define a premium pixel-art visual direction for the 2.5D Paris zones,
  inspired by top-tier adventure game presentation without copying protected
  assets, layouts, names, or trademarked style.
- [ ] Replace prototype visuals with cohesive pixel-art visual theme assets for
  streets, metro, restaurants, cafe terrasses, nature, crowds, props, and quest
  landmarks.
- [ ] Improve visual depth with layered scenery, pixel-consistent lighting,
  richer palettes, readable shadows, parallax, atmospheric detail, and clear
  foreground/background separation.
- [ ] Add expressive pixel-art animation polish for the pigeon, NPCs, crowds,
  equipment, props, object interactions, and quest feedback moments.
- [ ] Bring HUD, dialogue, quest markers, map, inventory, and pause UI into the
  same pixel-art skin while keeping text legible and controls readable.
- [x] Create an art review checklist covering charm, readability, animation
  feel, modular visual-theme boundaries, asset originality, and performance
  budget impact.

## P4 Production

- [x] Add browser smoke tests for loading, starting, saving, and completing a
  quest.
- [x] Add performance budgets for asset size, load time, and frame rate.
- [x] Add accessibility review and keyboard-only playthrough checks.
- [x] Add localization pipeline for story, UI, and item text.
- [x] Add release packaging and deployment workflow after an ADR.
- [x] Build a content authoring guide for future agent-created stories, themes,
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
- [ ] P5.7 Add a generic multi-quest runtime for objective progress, quest flags,
  rewards, and simple content-pack effects.
- [ ] P5.8 Keep `crumb_courier` working through the generic quest path or a
  compatibility wrapper so existing saves, tests, HUD, and e2e flows keep
  passing.
- [ ] P5.9 Implement `street_terrasses_table_republic` from
  `docs/paris-quest-bible.md` as the first playable quest-bible vertical slice.
- [ ] P5.10 Use existing or placeholder visuals for the first quest implementation so
  concurrent graphical-update branches can skin the quest later without merge
  pressure.
- [ ] P5.11 Keep quest text, dialogue, interactables, rewards, world-state changes,
  and music cues in content-pack data rather than scene-specific runtime code.
- [ ] P5.12 Add tests for generic quest transitions, reward-once behavior, save/load
  with multiple quests, malformed content references, and browser smoke progress
  through the new terrace quest.
- [ ] P5.13 Coordinate with active graphical branches before changing visual theme
  assets, final sprites, broad zone art, or pixel-art quest markers.

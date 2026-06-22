# TODO.md

Ranked roadmap for the Paris pigeon 2.5D browser game.

## P0 Foundation

- [ ] Create ADR `0001` choosing the browser game engine and architecture.
- [ ] Define the first playable spec: scope, controls, camera, win condition,
  and one Paris city quest.
- [ ] Initialize the private GitHub repo workflow: branches, PR template, issue
  labels, CODEOWNERS if useful.
- [ ] Add project stack after ADR: package manager, dev server, build, tests,
  lint, typecheck, and CI.
- [ ] Create base docs: `README.md`, `docs/specs/`, `docs/adr/`, asset policy,
  and contribution workflow.
- [ ] Define data contracts for content packs, visual themes, audio themes,
  player customization, equipment, and save files.

## P1 Core Prototype

- [ ] Implement a minimal 2.5D movement prototype with camera follow.
- [ ] Build a small Paris street slice with collisions and depth sorting.
- [ ] Add player pigeon controller, idle/walk/fly-hop animation states, and
  interaction prompts.
- [ ] Implement quest state: accept, progress, complete, reward.
- [ ] Add dialogue with a funny NPC and one short fetch/delivery quest.
- [ ] Add save/load for position, quest state, appearance, and equipment.

## P2 Modular Systems

- [ ] Load story and quest content from data, not engine code.
- [ ] Load replaceable visual theme packs from manifests.
- [ ] Load music, ambience, and sound effects through audio theme mappings.
- [ ] Add player appearance customization: body, feathers, accessory slots.
- [ ] Add equipment inventory with wearable and usable item types.
- [ ] Add content validation tests for malformed packs and missing assets.

## P3 Game Feel

- [ ] Design UI patterns inspired by strong 2.5D games: readable HUD, quest log,
  inventory, dialogue, map, and pause menu.
- [ ] Create three playable zone slices: city, metro, restaurant, and nature.
- [ ] Expand the Paris story arc with recurring jokes, memorable NPCs, and
  escalating pigeon-sized stakes.
- [ ] Add movement polish: shadows, parallax, depth cues, transitions, and
  responsive input.
- [ ] Add audio polish: main theme, zone ambience, interaction sounds, and
  quest stingers.
- [ ] Add settings: controls, volume, subtitles, language, and reduced motion.

## P4 Production

- [ ] Add browser smoke tests for loading, starting, saving, and completing a
  quest.
- [ ] Add performance budgets for asset size, load time, and frame rate.
- [ ] Add accessibility review and keyboard-only playthrough checks.
- [ ] Add localization pipeline for story, UI, and item text.
- [ ] Add release packaging and deployment workflow after an ADR.
- [ ] Build a content authoring guide for future agent-created stories, themes,
  zones, equipment, and music.


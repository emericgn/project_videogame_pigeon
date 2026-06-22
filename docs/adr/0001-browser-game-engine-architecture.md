# 0001. Browser Game Engine And Architecture

Status: Accepted
Date: 2026-06-22

## Context

The game is a browser-based 2.5D adventure about a pigeon in Paris. It needs
fast iteration, deterministic browser testing, and a modular structure so
story, quests, zones, visual themes, audio themes, player appearance, and
equipment can change without rewriting runtime code.

Multiple agents will work in parallel, so the first engine choice must keep the
codebase approachable, typed, data-driven, and easy to validate in small PRs.
The project also needs enough rendering and scene support for depth-sorted
sprites, tile-like maps, collisions, animation, camera follow, dialogue, UI
overlays, save/load, and asset loading without building a custom engine first.

## Decision

Use Phaser 3 with TypeScript as the browser game runtime.

The application architecture will be a plain TypeScript browser app organized
around these boundaries:

- Engine/runtime modules own Phaser bootstrapping, rendering, input, camera,
  collision, scene lifecycle, asset loading, save/load plumbing, and runtime
  registries.
- Game scenes compose engine services with validated data. Scenes should not
  hard-code story, quest, item, equipment, audio, or theme content.
- Content packs own quests, dialogue, zones, NPCs, items, equipment,
  localization strings, theme references, and music cues.
- Visual themes own sprites, tiles, animation definitions, UI skin tokens, and
  effects. They are selected through manifests instead of imports from story
  code.
- Audio themes own music, ambience, stingers, and sound effect mappings. Runtime
  audio code resolves logical cue IDs through the active audio theme.
- Player appearance and equipment are data-driven definitions validated before
  use, with runtime state stored separately from content definitions.
- Browser UI outside the canvas is allowed for menus, HUD, dialogue, inventory,
  settings, and accessibility controls, but it must communicate with the Phaser
  runtime through typed events or services rather than direct scene mutation.
- Shared data contracts should be documented and validated before multiple
  systems depend on them.

The follow-up stack work should set up a TypeScript browser project around this
decision, including package management, dev server, build, lint, typecheck,
tests, and browser smoke testing. This ADR does not choose those tooling details.

## Consequences

- Phaser provides mature browser rendering, input, animation, cameras, loaders,
  audio hooks, and collision primitives suitable for the first playable slice.
- TypeScript gives agents explicit contracts for engine services, content data,
  save files, and event boundaries.
- The project avoids the cost of building a custom renderer or scene system
  before there is playable game content.
- Phaser-specific code must stay inside runtime and scene integration layers so
  content packs and themes remain portable data.
- DOM UI and Phaser canvas state need a small typed bridge to avoid duplicated
  state or fragile cross-layer references.
- Future engine migration would require replacing runtime and scene integration
  layers, but validated content packs, themes, audio mappings, and save data
  should remain reusable if boundaries are respected.

## Alternatives

- PixiJS with a custom engine: gives more rendering control, but would require
  building input, scenes, loaders, collision conventions, camera behavior, and
  test harnesses earlier than this project needs.
- Three.js: strong for 3D scenes, but heavier than needed for a sprite-forward
  2.5D adventure and less direct for quest-driven 2D map interactions.
- Unity WebGL: mature tooling, but less friendly to small text-based agent PRs,
  browser bundle size, repository diffs, and data-first content workflows.
- Godot web export: capable for 2D games, but introduces engine project files
  and export workflow complexity before the browser TypeScript stack exists.
- No engine/custom Canvas runtime: maximizes control, but slows the first
  playable prototype and raises risk around camera, animation, input, asset, and
  collision systems.

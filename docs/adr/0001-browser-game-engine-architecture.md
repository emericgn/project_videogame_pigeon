# 0001. Browser Game Engine And Architecture

Status: Accepted
Date: 2026-06-22

## Context

The browser-based 2.5D Paris pigeon adventure needs fast iteration,
deterministic browser tests, and modular content so story, quests, zones,
visual/audio themes, player appearance, and equipment can change without engine
rewrites. Multiple agents need typed, data-driven boundaries plus rendering,
input, camera, collision, animation, dialogue, UI, save/load, and asset-loading
support without first building a custom engine.

## Decision

Use Phaser 3 with TypeScript.

Architecture boundaries:

- Engine/runtime owns Phaser bootstrapping, rendering, input, camera,
  collision, scene lifecycle, asset loading, save/load plumbing, and registries.
- Game scenes compose engine services with validated data; they must not
  hard-code story, quest, item, equipment, audio, or theme content.
- Content packs own quests, dialogue, zones, NPCs, items, equipment,
  localization strings, theme references, and music cues.
- Visual themes own sprites, tiles, animations, UI skin tokens, and effects via
  manifests, not story-code imports.
- Audio themes own music, ambience, stingers, and sound-effect mappings;
  runtime resolves logical cue IDs through the active audio theme.
- Player appearance/equipment are validated data definitions; runtime state is
  stored separately.
- DOM UI for menus, HUD, dialogue, inventory, settings, and accessibility is
  allowed only through typed events/services, not direct scene mutation.
- Shared data contracts must be documented and validated before multiple
  systems depend on them.

Stack tooling is decided separately.

## Consequences

- Phaser supplies mature browser rendering, input, animation, cameras, loaders,
  audio hooks, and collision primitives for the first playable slice.
- TypeScript gives explicit contracts for engine services, content, saves, and
  event boundaries.
- The project avoids building custom renderer/scene infrastructure before
  playable content exists.
- Phaser-specific code must stay in runtime and scene integration layers so
  content packs, themes, audio mappings, and save data remain reusable.
- DOM UI and canvas state need a typed bridge.
- Future engine migration replaces runtime/scene integration layers, not the
  validated content/theme/audio/save contracts if boundaries hold.

## Alternatives

- PixiJS plus custom engine: more rendering control, but requires earlier
  scene/input/loader/collision/camera/test infrastructure.
- Three.js: strong 3D, but heavier and less direct for sprite-forward 2.5D
  quest maps.
- Unity WebGL: mature, but worse for small text PRs, bundle size, diffs, and
  data-first workflows.
- Godot web export: capable, but adds engine project/export complexity before
  the TypeScript browser stack exists.
- Custom Canvas runtime: maximum control, but slows the first playable and adds
  camera, animation, input, asset, and collision risk.

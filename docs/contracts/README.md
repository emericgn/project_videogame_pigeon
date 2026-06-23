# Data Contracts

Engine-neutral JSON contracts for first-playable content, themes, appearance,
equipment, and saves. Runtime may choose any renderer/asset pipeline, but data
must use stable IDs and validate before load.

For authoring workflow and PR checklists, see
[`../content-authoring-guide.md`](../content-authoring-guide.md).

## Files

- `common.schema.json`: IDs, versions, localized text, paths, colors, vectors,
  conditions, effects, extension maps.
- `content-pack.schema.json`: story, quests, zones, NPCs, dialogue,
  interactions, strings, references.
- `visual-theme.schema.json`: sprites, tilesets, animations, UI skin, variants,
  effects.
- `audio-theme.schema.json`: buses, music, ambience, stingers, SFX, UI sounds,
  captions, event mappings.
- `player-customization.schema.json`: appearance slots/options/palettes/presets.
- `equipment.schema.json`: equipment slots, item definitions, behavior,
  inventory state, loadouts.
- `localization.schema.json`: story/dialogue, UI, and item/equipment catalogs.
- `save-file.schema.json`: persisted player, quest, dialogue, world, inventory,
  equipment, appearance, compatibility metadata.

## Versioning

- Every document includes `schemaVersion`; current contract version is `0.1.0`.
- Authored package `version` fields use SemVer.
- Backward-compatible additions bump minor; breaking changes bump major and
  need a migration path before old saves load.
- IDs are stable public contract values. Renames are breaking unless an alias or
  migration exists.

## Validation

Two passes:

1. JSON syntax and matching JSON Schema draft 2020-12 file.
2. Cross-file checks: referenced IDs exist, IDs are unique, asset paths resolve
   inside package/theme root, required themes/catalogs exist, and saves target
   compatible major versions.

Reject unknown top-level properties. Planned extension data lives under
`extensions`, keyed by stable provider-owned IDs. Asset paths are relative and
must not be absolute or traverse upward.

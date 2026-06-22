# Data Contracts

These contracts define the data boundaries for the first playable build. They
are engine-neutral JSON contracts: the runtime may choose any renderer or asset
pipeline, but content, themes, player appearance, equipment, and saves must use
stable IDs and validate before being loaded.

For agent-facing authoring workflow, examples, validation expectations, and PR
checklists, see [`../content-authoring-guide.md`](../content-authoring-guide.md).

## Files

- `common.schema.json`: shared IDs, versions, localized text, asset paths, colors,
  vectors, conditions, effects, and extension maps.
- `content-pack.schema.json`: story, quests, zones, NPCs, dialogue, interactions,
  string tables, and references to theme/catalog IDs.
- `visual-theme.schema.json`: sprites, tilesets, animation sets, UI skin tokens,
  visual variants, and lightweight effects.
- `audio-theme.schema.json`: mixer buses, music, ambience, stingers, sound
  effects, UI sounds, captions, and event mappings.
- `player-customization.schema.json`: data-driven appearance slots, options,
  palettes, presets, and saveable appearance selections.
- `equipment.schema.json`: equipment slots, item definitions, wearable/usable
  behavior, inventory state, and loadouts.
- `localization.schema.json`: message catalogs for story/dialogue, UI, and
  item/equipment text keyed by stable message IDs.
- `save-file.schema.json`: persisted player, quest, dialogue, world, inventory,
  equipment, appearance, and compatibility metadata.

## Versioning

- Every document includes `schemaVersion`. The current contract version is
  `0.1.0`.
- Document `version` fields describe authored content packages and use SemVer.
- Backward-compatible additions should bump the minor version. Breaking changes
  must bump the major version and include a migration path before old saves are
  loaded.
- IDs are stable public contract values. Renaming an ID is a breaking change
  unless an explicit alias or migration is provided.

## Validation Expectations

Validators should run in two passes:

1. Validate JSON syntax and each document against the matching JSON Schema draft
   2020-12 file.
2. Validate cross-file references that JSON Schema cannot fully prove:
   referenced IDs exist, IDs are unique within their collection, asset paths
   resolve inside the package/theme root, required themes and catalogs are
   available, and save files target compatible contract major versions.

Unknown top-level properties should be rejected. Planned extension points live
under `extensions` and are keyed by stable IDs owned by the extension provider.
Asset paths are relative package paths and must not be absolute or traverse
upward.

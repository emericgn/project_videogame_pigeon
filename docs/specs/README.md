# Specs

Specs describe intended player-facing behavior, data contracts, and authoring
rules before multiple agents or systems depend on them.

## Guidelines

- Keep each spec focused on one feature, system, or contract.
- State scope, non-goals, owned files, validation, and open questions.
- Prefer data-driven content boundaries over hard-coded story or asset choices.
- Link to ADRs for durable architecture, dependency, tooling, or format
  decisions.
- Update specs in the same change as the behavior or contract they explain.

## Expected Specs

- `first-playable.md` - first playable scope, controls, camera, win condition,
  and one Paris city quest.
- `data-contracts.md` - shared contracts for content packs, visual themes,
  audio themes, player customization, equipment, and save files.
- `content-packs.md` - story, quest, zone, NPC, item, equipment, and
  localization authoring rules.
- `visual-themes.md` - sprites, tiles, animation sets, UI skin tokens, and
  effects.
- `audio-themes.md` - music, stingers, ambience, and sound effect mappings.
- `save-format.md` - save/load schema, compatibility, and migration rules.

Create these as separate specs when their owning P0/P1 work starts. This
README is only a directory guide.

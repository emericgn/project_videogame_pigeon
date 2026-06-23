# Specs

Specs describe intended player-facing behavior, data contracts, and authoring
rules before multiple agents/systems depend on them.

Guidelines:

- Keep each spec focused on one feature, system, or contract.
- State scope, non-goals, owned files, validation, and open questions.
- Prefer data-driven boundaries over hard-coded story/asset choices.
- Link ADRs for durable architecture, dependency, tooling, or format decisions.
- Update specs with the behavior or contract they explain.

Expected specs:

- `first-playable.md`: first playable scope, controls, camera, win condition,
  one Paris city quest.
- `data-contracts.md`: shared content/theme/audio/appearance/equipment/save
  contracts.
- `content-packs.md`: story, quest, zone, NPC, item, equipment, localization
  authoring rules.
- `visual-themes.md`: sprites, tiles, animations, UI skin, effects.
- `audio-themes.md`: music, stingers, ambience, SFX mappings.
- `save-format.md`: save/load schema, compatibility, migration.

Create these separately when owning P0/P1 work starts. This README is only a
directory guide.

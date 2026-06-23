# Documentation

This directory holds durable project guidance. Keep docs concise, link to the
source of truth, and avoid duplicating detailed specs or data contracts owned by
other workstreams.

## Map

- `specs/` - feature, gameplay, content, and data-contract specs.
- `adr/` - Architecture Decision Records for durable technical decisions.
- `content-authoring-guide.md` - authoring workflow for stories, quests, zones,
  themes, audio, equipment, and localization-ready text.
- `paris-quest-bible.md` - adventure quest structure, Paris location concepts,
  philosophical themes, tone rules, and review checklist.
- `testing/` - manual and automated test guidance.
- `asset-policy.md` - asset sourcing, licensing, attribution, and review rules.
- `EXTERNAL_ASSET_IMPORTS.md` - curated external asset imports, source packs,
  approval scope, processed files, and next owner-review groups.
- `EXTERNAL_ASSET_WANTED_LIST.md` - missing external art packs/assets to source,
  including commercial-ready replacements for project-only generated art.
- `P6_ASSET_PACKS.md` - implemented P6.22/P6.23 draft asset pack contracts,
  source records, approval boundaries, and per-setting atlas plans.
- `P6_QUEST_ASSET_REUSE_PLAN.md` - owner visual review and one imported-asset
  reuse subtask per quest before atlas/runtime wiring.
- `contributing.md` - branch, validation, and PR workflow.

## P0 Notes

The engine and architecture decision is tracked in ADR `0001`
(`docs/adr/0001-*.md`). If that ADR does not exist yet, it is the required
first ADR and should be created before stack or runtime work proceeds.

Expected future specs include:

- `docs/specs/first-playable.md`
- `docs/specs/data-contracts.md`
- `docs/specs/content-packs.md`
- `docs/specs/visual-themes.md`
- `docs/specs/audio-themes.md`
- `docs/specs/save-format.md`

Do not define those contracts in this index. Link to the owning spec once it
exists.

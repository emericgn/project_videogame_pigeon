# 0010 Quest Bible Content Slice Integration

Status: Accepted
Date: 2026-06-23

## Context

P5.13 adds remaining quest-bible quests as playable vertical slices. ADR 0007
keeps quest writing in content packs; ADR 0008 defines the generic quest
runtime. Agents need a small pattern for adding slices, placeholder zones,
interactables, dialogue, rewards, and save/debug wiring without one runtime
adapter per quest.

## Decision

Quest-bible slices live under `src/content/questBible/`. Each exports one
generic quest definition plus zones, interactables, and dialogue.
`src/content/questBible/index.ts` composes them into the first-playable pack.

Scene code uses a generic quest-bible coordinator over the generic quest
runtime. It derives active targets from authored objectives, dispatches authored
transition events, unlocks follow-up quests from rewards, persists generic quest
state through the shared save schema, and publishes each quest in debug state.

Optional `StreetInteractable.questId` and `questEventByStatus` metadata may map
interactions to events when needed. Default remains objective-target inference.

## Consequences

- New quest-bible content lands in isolated files with less merge pressure.
- Quest text and world changes remain data; runtime code stays generic.
- Tests should assert required core zones, not exact first-playable pack size,
  unless a fixture needs that constraint.
- Quest-bible saves remain generic; Crumb Courier and Table Republic
  compatibility wrappers stay.

## Alternatives

- One runtime wrapper per quest: simple early, but hard-codes progression.
- Put all quest-bible data in `firstPlayablePack.ts`: less indirection, more
  conflicts and harder subagent work.
- Keep P5.13 spec-only: avoids runtime work but fails playable-slice scope.

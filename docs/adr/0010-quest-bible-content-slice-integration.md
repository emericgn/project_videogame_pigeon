# 0010 Quest Bible Content Slice Integration

Status: Accepted
Date: 2026-06-23

## Context

P5.13 adds the remaining quest-bible quests as playable vertical slices. Multiple agents need to author quest content without repeatedly editing the main first-playable pack or scene-specific runtime code.

ADR 0007 keeps quest writing in content packs, and ADR 0008 defines a generic quest runtime boundary. The missing piece is a small integration pattern for adding authored quest slices, placeholder zones, interactables, dialogue, rewards, and save/debug wiring without creating one runtime adapter per quest.

## Decision

Quest-bible vertical slices are authored as standalone modules under `src/content/questBible/`. Each slice exports one generic quest definition plus its zones, interactables, and dialogue. The `src/content/questBible/index.ts` file composes those slices into the first-playable pack.

Scene code uses a generic quest-bible coordinator over the existing generic quest runtime. It derives active targets from authored objectives, dispatches authored transition events, unlocks follow-up quests from rewards, persists generic quest state through the shared save schema, and publishes each quest in debug state.

Optional `StreetInteractable.questId` and `questEventByStatus` metadata may be used when a future quest needs explicit interaction-to-event mapping. The default path remains objective-target inference.

## Consequences

New quest-bible content can be added with isolated files and minimal merge pressure. Content authors keep quest text and world changes in data, while runtime code remains generic.

The first-playable content pack now contains more than the original four zones, so tests should assert required core zones rather than exact pack size unless a specific fixture needs that constraint.

Quest-bible saves remain generic quest saves. Compatibility wrappers stay in place for Crumb Courier and Table Republic.

## Alternatives

- Add one runtime wrapper per quest. This would be simple initially but would hard-code content progression into scene/game modules.
- Put all quest-bible data directly into `firstPlayablePack.ts`. This would reduce indirection but would increase merge conflicts and make subagent content work harder to integrate.
- Keep P5.13 as spec-only content. This would avoid runtime work but would not satisfy the playable vertical-slice requirement.

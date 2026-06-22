# 0008. Generic Quest Runtime Boundary

Status: Accepted
Date: 2026-06-22

## Context

P5.7 requires a generic multi-quest runtime for objective progress, quest flags,
rewards, and simple content-pack effects. P5.8 requires the existing
`crumb_courier` quest to keep working for current saves, tests, HUD, and browser
smoke flows.

The repository already has generic content-pack and save-file contract shapes
for quests, objectives, rewards, world flags, and effects, but the first
playable scene still uses Crumb Courier-specific runtime helpers. Future quest
packs need a reusable path without moving authored story or quest content into
scene code.

## Decision

Add a pure TypeScript generic quest runtime under `src/game/` that owns
content-driven quest state transitions, objective progress, quest-scoped flags,
reward-once tracking, and simple effect emission.

The generic runtime must stay independent of Phaser, DOM UI, localStorage,
inventory catalogs, and scene objects. Scene and save layers apply returned
effects and keep compatibility wrappers where existing UI, e2e tests, or saves
expect Crumb Courier-specific fields.

`crumb_courier` remains available through its existing public helper API, but
that API delegates progression and normalization to the generic runtime where
practical. Existing save variables such as `runtime_status`,
`progress_tag_ids`, and `reward_ids` remain readable so old saves continue to
load.

## Consequences

- New quests can share objective progression and reward tracking without
  copying Crumb Courier logic into scenes.
- Content packs remain the source of quest text, objectives, rewards, and
  simple effects.
- The save-file schema does not need a version bump because the current generic
  `quests[]`, `objectives[]`, and `variables` shapes already support this
  runtime state.
- Scene code still needs thin adapters for game-specific side effects such as
  inventory grants, equipment changes, audio cues, and visual feedback.
- Crumb Courier compatibility code stays until the first playable HUD and e2e
  surfaces are generalized.

## Alternatives

- Replace Crumb Courier scene logic directly with a broad quest manager. This
  was rejected for P5.7/P5.8 because it would increase UI and e2e churn before
  another playable quest exists.
- Store all quest progression only as scene-specific variables. This was
  rejected because it would keep future content from using the generic
  content-pack and save contracts.
- Change the content-pack schema before adding runtime code. This was deferred
  because the existing schema already has quest, objective, reward, condition,
  and effect primitives sufficient for this step.

# 0008. Generic Quest Runtime Boundary

Status: Accepted
Date: 2026-06-22

## Context

P5.7 needs generic multi-quest objective progress, quest flags, rewards, and
content-pack effects. P5.8 requires `crumb_courier` compatibility for saves,
tests, HUD, and smoke flows. Existing contracts already cover quests,
objectives, rewards, flags, and effects, but the first playable scene still has
Crumb Courier-specific helpers.

## Decision

Add a pure TypeScript generic quest runtime under `src/game/` for
content-driven quest state transitions, objective progress, quest-scoped flags,
reward-once tracking, and simple effect emission.

The runtime must stay independent of Phaser, DOM UI, `localStorage`, inventory
catalogs, and scene objects. Scene/save layers apply returned effects and keep
compatibility wrappers for existing UI, e2e tests, and saves.

`crumb_courier` keeps its public helper API, delegating progression and
normalization to the generic runtime where practical. Existing save variables
`runtime_status`, `progress_tag_ids`, and `reward_ids` remain readable.

## Consequences

- New quests share progression/reward logic without scene copies.
- Content packs remain source of truth for text, objectives, rewards, and
  simple effects.
- No save-schema version bump is needed because existing `quests[]`,
  `objectives[]`, and `variables` shapes support the state.
- Scene adapters still handle game-specific side effects: inventory grants,
  equipment changes, audio cues, and visual feedback.
- Crumb Courier compatibility stays until first-playable HUD/e2e surfaces are
  generalized.

## Alternatives

- Replace scene logic with a broad manager immediately: too much UI/e2e churn.
- Store progression only in scene variables: blocks generic content packs.
- Change content-pack schema first: deferred; existing primitives are enough.

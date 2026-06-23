# 0014. DOM Accessibility Mirror

Status: Accepted
Date: 2026-06-23

## Context

The game renders HUD, prompts, dialogue, quest log, inventory, map, pause menu,
and settings text inside the Phaser canvas. That keeps visuals cohesive but
hides critical text from screen readers. ADR 0001 allows DOM UI outside the
canvas through typed services, not direct scene mutation. P8.2 needs an
accessibility contract that works in normal play, not only debug/e2e sessions.

## Decision

Add `src/runtime/uiTextState.ts`. Scenes/future UI adapters publish critical
game text; consumers subscribe to read-only snapshots. Safe default state is
valid before Phaser starts and describes loading.

The UI text state includes:

- current zone id, kind, display name
- active quest title, status, objective text
- active interaction prompt
- active dialogue speaker/text
- inventory/equipment summaries
- active panel id/text
- map, pause, settings text
- quest-log summaries
- optional recent audio caption/event text

Add `src/runtime/accessibilityMirror.ts`. It creates one visually hidden
semantic region outside the Phaser canvas, subscribes to UI text state, and
updates stable `data-testid` DOM nodes. It is installed on normal page load and
must not depend on `?debug`, `?e2e`, or development-only flags.

Active objective, prompt, dialogue, panel, and optional audio caption use polite
atomic live regions. The region remains visually hidden but assistive-tech
available.

## Consequences

- Screen readers receive semantic, testable critical game text while canvas UI
  remains visually unchanged.
- Scenes publish through a typed boundary; DOM code does not inspect Phaser.
- E2E tests can assert accessibility text from DOM state without debug state.
- Future DOM UI can reuse the same state service.
- Scene code needs narrow publishing hooks until more UI moves to DOM.

## Alternatives

- Move all HUD/panels to DOM now: too broad for P8.2 and layout-risky.
- Read Phaser text objects directly: rejected; couples DOM accessibility to
  scene internals.
- Expose text only through debug/e2e state: rejected; accessibility must exist
  in normal play.

# 0014. DOM Accessibility Mirror

Status: Accepted
Date: 2026-06-23

## Context

The browser game renders its primary HUD, prompts, dialogue, quest log,
inventory, map, pause menu, and settings text inside the Phaser canvas. That
keeps the visual presentation cohesive, but it does not expose critical game
text to screen readers or other assistive technologies.

ADR 0001 allows browser UI outside the canvas when it communicates with the
Phaser runtime through typed services instead of direct scene mutation. P8.2
needs a durable accessibility contract that can support the existing canvas UI
and future DOM overlays without tying accessibility behavior to debug or e2e
flags.

## Decision

Add a typed runtime UI text state service under `src/runtime/uiTextState.ts`.
Scenes and future UI adapters publish critical game text through this service.
Consumers subscribe to a read-only state snapshot. The safe default state is
valid before Phaser has started and describes the game as loading.

The UI text state contract includes:

- current zone id, kind, and display name
- active quest title, status, and objective text
- active interaction prompt, when one is visible
- active dialogue speaker and text, when dialogue is active
- inventory and equipment summaries
- active panel id and text
- map, pause, and settings text
- quest summaries for the quest log
- optional recent audio caption or event text when runtime audio needs a
  semantic caption surface

Add a DOM mirror installer under `src/runtime/accessibilityMirror.ts`. The
installer creates one visually hidden semantic region outside the Phaser canvas,
subscribes to the UI text state, and updates stable DOM nodes with
`data-testid` selectors. The mirror is installed on normal page load and must
not depend on `?debug`, `?e2e`, or any development-only flag.

Live behavior is split by text purpose: the active objective, prompt, dialogue,
panel, and optional audio caption use polite live regions with atomic updates.
The region remains visually hidden but available to assistive technology.

## Consequences

- Screen readers receive a semantic, testable representation of critical game
  text while the canvas UI remains visually unchanged.
- Runtime scenes publish text through a typed boundary instead of allowing DOM
  code to inspect Phaser objects directly.
- E2E tests can assert accessibility text from DOM state without relying on
  debug state.
- Future DOM UI work can reuse the same state service rather than inventing a
  second UI contract.
- Scene code still needs narrow publishing hooks until more UI moves out of the
  Phaser scene.

## Alternatives

- Move all HUD and panels to DOM immediately. This would improve semantics, but
  it is too broad for P8.2 and risks layout regressions.
- Read Phaser text objects directly from the mirror. This was rejected because
  it couples DOM accessibility to scene internals and makes future UI changes
  harder.
- Expose accessibility text only through debug or e2e state. This was rejected
  because assistive technology support must exist in normal play sessions.

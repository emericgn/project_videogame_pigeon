# Accessibility Review

This checklist tracks P4 accessibility coverage for the first playable browser
loop. It focuses on the current Phaser canvas experience, keyboard controls,
subtitles, reduced motion, and the in-game settings overlay.

## Current Coverage

- Keyboard-only path: `tests/e2e/accessibility.spec.ts` completes Crumb Courier
  with Playwright keyboard events and debug-state movement targets.
- DOM accessibility mirror: `tests/e2e/accessibility.spec.ts` loads the normal
  game URL without `?debug` or `?e2e` and asserts that the hidden semantic DOM
  mirror exposes the initial zone, objective, inventory, settings text, region
  role, and live-region attributes.
- Settings access: the same spec opens pause with `Escape`, toggles reduced
  motion with `M`, toggles subtitles with `T`, and verifies the debug state.
- Readable panels: `tests/e2e/playable-loop.spec.ts` opens quest log,
  inventory, map, and pause panels and checks the browser reports no uncaught
  errors.
- Settings persistence and normalization: `tests/unit/settingsState.test.ts`
  covers malformed settings, persistence, subtitle toggles, reduced motion, and
  volume helpers.

## Review Checklist

| Area | Check | Current expectation |
| --- | --- | --- |
| Readable UI | HUD text, prompts, dialogue, panels, and overlays remain legible and do not overlap at common desktop sizes. | Review at 960x540 canvas and 1280x720 browser viewport before release. |
| Controls | Every first-playable objective can be reached with keyboard only. | Movement uses `WASD` or arrow keys, interact uses `E`/`Space`/`Enter`, panels use `J`/`I`/`M`, pause uses `Escape`, and restart uses `R`. |
| Subtitles | Story and feedback dialogue can be displayed without audio. | Subtitles default to on and can be toggled from the pause settings row with `T`. |
| Reduced motion | Motion-heavy feedback can be disabled without blocking play. | Reduced motion is available from pause with `M`; the e2e playthrough runs with it enabled. |
| Settings | Settings can be reached, changed, and exited with keyboard only. | Pause exposes volume, subtitles, language, reduced motion, mute, controls, panel keys, pause, and restart. |
| Screen-reader text | Critical canvas-rendered text has an equivalent semantic DOM mirror. | `src/runtime/uiTextState.ts` publishes read-only text state and `src/runtime/accessibilityMirror.ts` mirrors it outside `#game`. |

## DOM Accessibility Mirror Contract

ADR `0014` defines the durable contract. Runtime code publishes critical game
text through `src/runtime/uiTextState.ts`; the DOM mirror subscribes to that
state and creates one visually hidden semantic region outside the Phaser canvas.
This mirror is installed during normal `src/main.ts` startup and must not depend
on `?debug`, `?e2e`, or scene debug state.

The state surface covers current zone, active objective, active prompt,
dialogue, inventory and equipment summary, active panel, map text, pause text,
settings text, quest summaries, and optional recent audio caption or event text.
State consumers receive read-only snapshots with safe loading defaults.

Stable DOM selectors:

- `data-testid="accessibility-mirror"`: root `role="region"` element.
- `data-testid="accessibility-zone"`: current zone text.
- `data-testid="accessibility-objective"`: active quest and objective, polite
  live region.
- `data-testid="accessibility-prompt"`: visible interaction prompt, polite live
  region.
- `data-testid="accessibility-dialogue"`: active dialogue line, polite live
  region.
- `data-testid="accessibility-inventory"`: satchel, item, and equipment summary.
- `data-testid="accessibility-panel"`: active quest log, inventory, map, or
  pause panel text, polite live region.
- `data-testid="accessibility-map"`: map objective text.
- `data-testid="accessibility-pause"`: pause menu text.
- `data-testid="accessibility-settings"`: settings and control text.
- `data-testid="accessibility-quests"`: quest-log summaries.
- `data-testid="accessibility-audio"`: optional recent audio caption, polite
  live region.

## Manual Review Steps

1. Run the local dev server on localhost with `npm run dev`.
2. Load the game and use only the keyboard to accept Crumb Courier, collect the
   chalk tag, and return to the cafe owner.
3. Inspect the DOM and confirm the `accessibility-mirror` region is outside
   `#game`, visually hidden, and updating zone/objective/prompt/dialogue text
   during play.
4. Open pause with `Escape`; toggle subtitles, reduced motion, mute, language,
   and volume; resume with `Escape`.
5. Confirm dialogue remains readable when subtitles are on and that disabling
   subtitles hides dialogue text without blocking quest progress.
6. Confirm reduced motion removes hop-flap/camera motion polish while preserving
   movement, collision, prompts, and quest completion.
7. Check the HUD, prompt, dialogue, quest log, inventory, map, pause overlay,
   and completion overlay for readable text and no overlap.

## Known Gaps

- The primary visible UI is still rendered inside the Phaser canvas. Screen
  readers now receive the P8.2 DOM mirror, but future passes should verify it
  with real assistive technology and decide which overlays should become native
  DOM controls.
- Keyboard remapping is represented in settings data but does not yet have an
  in-game remapping interface.

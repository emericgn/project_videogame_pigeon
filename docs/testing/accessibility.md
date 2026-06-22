# Accessibility Review

This checklist tracks P4 accessibility coverage for the first playable browser
loop. It focuses on the current Phaser canvas experience, keyboard controls,
subtitles, reduced motion, and the in-game settings overlay.

## Current Coverage

- Keyboard-only path: `tests/e2e/accessibility.spec.ts` completes Crumb Courier
  with Playwright keyboard events and debug-state movement targets.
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

## Manual Review Steps

1. Run the local dev server on localhost with `npm run dev`.
2. Load the game and use only the keyboard to accept Crumb Courier, collect the
   chalk tag, and return to the cafe owner.
3. Open pause with `Escape`; toggle subtitles, reduced motion, mute, language,
   and volume; resume with `Escape`.
4. Confirm dialogue remains readable when subtitles are on and that disabling
   subtitles hides dialogue text without blocking quest progress.
5. Confirm reduced motion removes hop-flap/camera motion polish while preserving
   movement, collision, prompts, and quest completion.
6. Check the HUD, prompt, dialogue, quest log, inventory, map, pause overlay,
   and completion overlay for readable text and no overlap.

## Known Gaps

- The primary UI is rendered inside the Phaser canvas, so screen readers do not
  yet receive semantic HUD, quest, dialogue, inventory, map, or settings text.
  A future accessibility pass should mirror critical game text into DOM
  regions or move suitable overlays to DOM UI.
- Keyboard remapping is represented in settings data but does not yet have an
  in-game remapping interface.

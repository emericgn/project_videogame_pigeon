# Accessibility Review

P4 accessibility coverage for the Phaser canvas loop: keyboard controls,
subtitles, reduced motion, settings, and DOM accessibility mirror.

## Current Coverage

- Keyboard-only path: `tests/e2e/accessibility.spec.ts` completes Crumb Courier
  with Playwright keyboard events and debug movement targets.
- DOM mirror: the same spec loads normal game URL without `?debug`/`?e2e` and
  asserts hidden semantic text for zone, objective, inventory, settings, region
  role, and live regions.
- Settings: pause with `Escape`; toggle reduced motion with `M`; subtitles with
  `T`; verify debug state.
- Panels: `tests/e2e/playable-loop.spec.ts` opens quest log, inventory, map,
  and pause panels and checks for uncaught errors.
- Settings normalization: `tests/unit/settingsState.test.ts`.

## Review Checklist

| Area | Current expectation |
| --- | --- |
| Readable UI | HUD, prompts, dialogue, panels, and overlays legible without overlap at 960x540 canvas and 1280x720 browser viewport. |
| Controls | First-playable objectives reachable with keyboard: `WASD`/arrows, `E`/`Space`/`Enter`, `J`/`I`/`M`, `Escape`, `R`. |
| Subtitles | Dialogue/feedback display without audio; subtitles default on and toggle with `T`. |
| Reduced motion | Available from pause with `M`; e2e playthrough runs with it enabled. |
| Settings | Pause exposes volume, subtitles, language, reduced motion, mute, controls, panel keys, pause, restart. |
| Screen-reader text | `src/runtime/uiTextState.ts` publishes read-only text; `src/runtime/accessibilityMirror.ts` mirrors it outside `#game`. |

## DOM Mirror Contract

ADR `0014` is canonical. Runtime publishes critical text through
`src/runtime/uiTextState.ts`; `src/runtime/accessibilityMirror.ts` installs one
visually hidden semantic region during normal `src/main.ts` startup. It must not
depend on `?debug`, `?e2e`, or scene debug state.

State covers zone, objective, prompt, dialogue, inventory/equipment, active
panel, map, pause, settings, quest summaries, and optional audio caption/event.
Consumers receive read-only snapshots with safe loading defaults.

Stable selectors:

- `data-testid="accessibility-mirror"`: root `role="region"`
- `data-testid="accessibility-zone"`
- `data-testid="accessibility-objective"`: polite live region
- `data-testid="accessibility-prompt"`: polite live region
- `data-testid="accessibility-dialogue"`: polite live region
- `data-testid="accessibility-inventory"`
- `data-testid="accessibility-panel"`: polite live region
- `data-testid="accessibility-map"`
- `data-testid="accessibility-pause"`
- `data-testid="accessibility-settings"`
- `data-testid="accessibility-quests"`
- `data-testid="accessibility-audio"`: polite live region

## Manual Review

1. Run localhost dev server with `npm run dev`.
2. Use only keyboard to accept Crumb Courier, collect the chalk tag, and return
   to the cafe owner.
3. Confirm `accessibility-mirror` is outside `#game`, visually hidden, and
   updating zone/objective/prompt/dialogue.
4. Open pause with `Escape`; toggle subtitles, reduced motion, mute, language,
   and volume; resume with `Escape`.
5. Confirm subtitles/dialogue readability and that hiding subtitles does not
   block quest progress.
6. Confirm reduced motion removes hop-flap/camera polish while preserving
   movement, collision, prompts, and quest completion.
7. Check HUD, prompt, dialogue, quest log, inventory, map, pause, and completion
   overlay for readable non-overlapping text.

## Known Gaps

- Primary visible UI is still canvas-rendered. Screen readers get the P8.2 DOM
  mirror, but future passes should test real assistive technology and decide
  which overlays should become native DOM controls.
- Keyboard remapping exists in settings data but not as an in-game remapping UI.

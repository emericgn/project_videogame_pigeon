# Player Behavior Report: 2026-06-23 Fresh Player

## Metadata

- Commit SHA: `632d1941f9deb8283608a8d0e1cfdd90358e0678`
- Branch or PR: `p7-player-behavior-testing`
- Browser and version: Chromium `149.0.7827.55`
- Playwright: `1.61.0`
- Viewports: `1280 x 720`, `960 x 540`, `375 x 667`
- Controls: keyboard movement, panel keys, pause, interact, restart
- Save state: fresh save, phase reloads, quest-completed saves, seeded zone saves
- Quest phase: Crumb Courier, Table Republic, quest-bible route checks

## Validation Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm run typecheck` | Pass | Re-run after P7 fixes. |
| `npm run lint` | Pass | ESLint clean. |
| `npm run test` | Pass | 20 files, 101 tests. |
| `npm run test:e2e` | Pass | 18 Chromium tests. Required escalation because sandboxed local server binding failed with `EPERM`. |
| `npm run performance:budgets` | Pass | Estimated initial load `3.49s <= 3.50s`; largest runtime file `1.48 MiB <= 1.60 MiB`. |

## Route

Fresh-player route completed Crumb Courier with normal keyboard movement,
prompts, dialogue, save/reload, panels, pause settings, and restart actions.
Quest order abuse checks covered early chalk-tag interaction, early return to
the cafe owner, repeated completed-owner interaction, reward-once behavior, and
Table Republic objective gating through score, chalkboard, umbrella, and steward.

Roaming checks covered edges and target approaches across city, metro, bistro,
park, Bois, Catacombes, Marais, quais, Stalingrad, RATP, Republique, and the
future civic route. No stuck positions or canvas void exposure remained after
the pass.

## Coverage Checklist

| P7 item | Covered | Evidence |
| --- | --- | --- |
| P7.0 Fresh-player template | Yes | `README.md` and `report-template.md` added. |
| P7.1 Fresh-player playthrough | Yes | Crumb Courier e2e completion and manual/subagent route evidence. |
| P7.2 Free roaming and collision stress | Yes | Subagent edge/approach checks; no stuck positions. |
| P7.3 Curious-player interactions | Yes | Enabled/disabled prompt checks and exit-overlap regression. |
| P7.4 Quest order abuse | Yes | Reward-once and out-of-order checks; no duplicate rewards. |
| P7.5 UI-heavy play | Yes | Panel e2e checks plus blocked-interact regression. |
| P7.6 Save/load resilience | Yes | Reloads at quest phases and restart regression. |
| P7.7 Accessibility player paths | Yes | Keyboard-only, subtitles, reduced motion e2e checks. |
| P7.8 Browser/device coverage | Yes | Desktop, 960 x 540, and 375 x 667 viewport checks. |
| P7.9 Performance feel | Yes | Budgets pass; debug FPS stayed above target in probes. |
| P7.10 Content consistency | Yes | Quest, save, reward, and route state checked. |
| P7.11 Normalized findings | Yes | Findings table below. |
| P7.12 Automated coverage triage | Yes | High-risk findings converted to Playwright coverage. |
| P7.13 Roadmap triage | Yes | Fixed or recorded every finding. |

## Findings

| ID | Severity | Area | Reproduction | Result |
| --- | --- | --- | --- | --- |
| P7-F1 | High | Restart | Complete Crumb Courier and press `R`. | Fixed in `BootScene.restartFirstPlayable()` by clearing the save and reloading the page. Covered by `restarts cleanly after completing Crumb Courier`. |
| P7-F2 | High | UI input | Stand near cafe owner, open quest log, press `E`, close quest log. | Fixed by consuming `interact` taps while UI blocks play. Covered by `does not queue interactions while a UI panel blocks play`. |
| P7-F3 | Blocker | Exit priority | Stand at `place_republique_strike` `(1608, 560)`. | Fixed by making exits win exact-distance ties. Covered by `prioritizes an exit over a same-position flavor interactable`. |
| P7-F4 | High | Quest log/debug content | Complete Crumb Courier; later quests are active but debug objective/log remain Crumb-only. | Fixed by publishing the active quest objective and rendering dynamic quest-log rows. Covered by post-Crumb e2e objective assertion. |
| P7-F5 | Medium | E2E focus | Parallel e2e occasionally missed keyboard panel input. | Mitigated with explicit page focus and longer UI polling; full 18-test suite passes. |
| P7-F6 | Medium | Mobile-like viewport | `375 x 667` portrait viewport previously allowed horizontal overflow. | Fixed with viewport-contained canvas CSS. Covered by viewport-fit e2e checks. Text is small but playable; a responsive portrait UI is future product scope beyond the accepted `960 x 540` game viewport. |
| P7-F7 | Medium | Accessibility semantics | Canvas UI does not expose full HUD/dialogue text to screen readers. | Known limitation already recorded in `docs/testing/accessibility.md`; keyboard/subtitle/reduced-motion paths pass. Non-blocking for this P7 pass because no new screen-reader contract exists yet. |
| P7-F8 | Medium | Performance headroom | Initial load estimate is `3.49s` against a `3.50s` budget. | Non-blocking because the accepted budget still passes and `npm run performance:budgets` guards drift. |
| P7-F9 | Medium | Audio cue effects | Some generic quest `play-cue` effects are authored but not consumed by scene audio mapping. | Non-blocking for this P7 pass because progression, feedback text, saves, and tests pass; audio expansion remains content-polish scope. |

## Automation Added

- `tests/e2e/player-behavior.spec.ts`
  - Viewport containment for desktop, game viewport, and mobile-like viewport.
  - Same-position exit/interactable priority regression.
- `tests/e2e/playable-loop.spec.ts`
  - UI-blocked interaction tap regression.
  - Restart-after-completion regression.
  - Post-Crumb active debug objective assertion.

## Screenshots

- `docs/testing/player-behavior/screenshots/2026-06-23-desktop-fresh.png`
- `docs/testing/player-behavior/screenshots/2026-06-23-desktop-quest-log.png`
- `docs/testing/player-behavior/screenshots/2026-06-23-mobile-fresh.png`
- `docs/testing/player-behavior/screenshots/2026-06-23-mobile-pause.png`

## Console Errors

No browser console errors or page errors remain in the passing e2e suite. Earlier
restart page errors were fixed and covered.

## Roadmap Triage

All P7 roadmap items are complete for this pass. Blocker and high-risk findings
were fixed with deterministic Playwright coverage. Remaining observations are
explicitly non-blocking for this pass and have existing guards or documentation.

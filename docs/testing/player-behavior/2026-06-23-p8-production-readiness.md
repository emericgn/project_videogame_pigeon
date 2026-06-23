# P8 Production Readiness Evidence - 2026-06-23

## Scope

This pass closes the P8 follow-up items from the 2026-06-23 player-behavior
review:

- portrait HUD and panel readability at desktop, `960 x 540`, and `375 x 667`;
- DOM accessibility mirror coverage for canvas-rendered game text;
- generic quest `play-cue` effect dispatch through the active audio theme;
- initial payload margin improvement by removing direct UI atlas PNG runtime
  imports;
- full quest-bible browser route completion without debug shortcuts.

## Evidence

Screenshots captured from a localhost Vite build:

- `docs/testing/player-behavior/screenshots/2026-06-23-p8-desktop-fresh.png`
- `docs/testing/player-behavior/screenshots/2026-06-23-p8-game-viewport.png`
- `docs/testing/player-behavior/screenshots/2026-06-23-p8-mobile-fresh.png`

Automated route evidence:

- `npm run test:e2e -- tests/e2e/quest-bible-no-debug.spec.ts`
  passed in normal URL mode with no `debug` or `e2e` query flag. The route
  completes Crumb Courier, Table Republic, every quest-bible vertical slice,
  and a mid-chain reload before finishing at the Republique civic route.

Focused runtime evidence:

- `npm run test -- --run tests/unit/questBibleRuntime.test.ts` covers
  quest-bible route ordering, multi-target quest interactions, reward unlocks,
  and save round-tripping.
- `npm run typecheck` passed after the P8 runtime, UI, audio, validation, and
  route changes.

Full validation:

- `npm run lint` passed.
- `npm run test` passed: 20 files, 106 tests.
- `PLAYWRIGHT_E2E_PORT=44218 npm run test:e2e` passed: 20 browser tests,
  including the no-debug route. The alternate localhost port avoided a stale
  strict-port listener from an interrupted earlier run.
- `npm run performance:budgets` passed. Production build budget highlights:
  estimated initial load `3.46 s <= 3.50 s`, largest runtime file
  `1.47 MiB <= 1.60 MiB`, runtime requests `5 <= 12`.

Cleanup audit:

- P8.6 audit searched `src/`, `tests/`, `docs/`, and `TODO.md` for stale
  comments, obsolete TODO/FIXME markers, redundant compatibility shims, and dead
  test fixtures. No behavior code was removed. Remaining hits are current
  roadmap/docs wording, intentional save compatibility tests, temporary story
  copy, or normal test helper loop terminology.

## Notes

The no-debug route is intentionally slow because it uses keyboard movement,
production prompts, real dialogue timing, and local storage persistence instead
of teleporting through debug state.

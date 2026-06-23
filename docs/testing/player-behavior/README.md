# Player Behavior Test Reports

This folder records P7 direct player-behavior passes. Each report should be
replayable without chat context.

Use `report-template.md`; name dated reports `YYYY-MM-DD-short-scope.md`.

Before a full pass, run or justify skipping:

- `npm run build`
- `npm run test:e2e`
- `npm run performance:budgets`

Reports include build SHA, branch/PR, browser/version, viewport, controls,
route, save state, quest phase, useful screenshots, console errors, findings
with severity/repro/owner action, automation candidates, and roadmap triage for
each blocker, repeated issue, or deferred action.

## Reports

| Date | Report | Scope | Result |
| --- | --- | --- | --- |
| 2026-06-23 | `2026-06-23-fresh-player.md` | First P7 pass across fresh-player route, roaming, interactions, UI, save/load, accessibility, device, performance, and content consistency. | Complete |

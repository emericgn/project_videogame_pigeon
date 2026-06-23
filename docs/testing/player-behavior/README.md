# Player Behavior Test Reports

This folder records direct player-behavior passes for P7. Each pass should be
easy to replay without chat context.

Use `report-template.md` for new reports and name dated reports with
`YYYY-MM-DD-short-scope.md`.

Before a full pass, run or explicitly justify skipping:

- `npm run build`
- `npm run test:e2e`
- `npm run performance:budgets`

Reports should include:

- build SHA, branch or PR, browser/version, viewport, and controls
- route, save state, quest phase, screenshots when useful, and console errors
- findings with severity, owner action, and exact reproduction steps
- follow-up Playwright or unit coverage candidates
- roadmap triage showing every blocker, repeated issue, or deferred action

## Reports

| Date | Report | Scope | Result |
| --- | --- | --- | --- |
| 2026-06-23 | `2026-06-23-fresh-player.md` | First P7 pass across fresh-player route, roaming, interactions, UI, save/load, accessibility, device, performance, and content consistency. | Complete |

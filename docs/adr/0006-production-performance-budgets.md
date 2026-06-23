# 0006. Production Performance Budgets

Status: Accepted
Date: 2026-06-22

## Context

P4 needs concrete asset-size, load-time, and frame-rate budgets. The project
uses npm, Vite, TypeScript, Vitest, and Playwright, keeps `dist/` out of git,
and needs deterministic local/CI validation without new dependencies or
browser-only requirements.

## Decision

Add `scripts/check-performance-budgets.mjs` and expose it as
`npm run performance:budgets`.

The checker reads generated `dist/` output and enforces runtime payload,
runtime assets, largest runtime file, source maps, total output, runtime request
count, and deterministic estimated initial load time. Limits live in
`docs/performance-budgets.md`.

Frame-rate validation uses browser-visible debug/e2e state, not Phaser
internals. With `?debug=1` or `?e2e=1`, the game publishes rolling frame-rate
samples. Accepted target: at least 50 average FPS and 30 minimum rolling FPS
over the latest 120 frames at the 960 x 540 game viewport after scene settle.

## Consequences

- Agents/CI can validate production output with one npm command.
- The checker remains dependency-free Node code.
- Source maps stay enabled but tracked separately from runtime payload.
- Browser-visible FPS state enables future Playwright assertions without
  heavier initial e2e coverage.
- Budget increases require deliberate docs or ADR updates.

## Alternatives

- Lighthouse/browser tracing now: richer but heavier and premature.
- Check only final bundle size: simpler but misses source maps, requests, and
  load-time pressure.
- Add Playwright FPS assertions now: useful later, but higher flake risk for
  the initial deterministic budget PR.

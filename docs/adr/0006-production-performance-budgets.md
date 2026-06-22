# 0006. Production Performance Budgets

Status: Accepted
Date: 2026-06-22

## Context

P4 requires concrete performance budgets for asset size, load time, and frame
rate. The project already uses npm, Vite, TypeScript, Vitest, and Playwright,
and it keeps generated `dist/` output out of git. Multiple agents need a
deterministic command that can validate production build outputs locally and in
CI without adding new dependencies or browser-only test requirements.

## Decision

Add a Node-based production budget checker at
`scripts/check-performance-budgets.mjs` and expose it through
`npm run performance:budgets`.

The checker builds from generated `dist/` outputs and enforces budgets for
runtime payload, runtime assets, largest runtime file, source maps, total
output, runtime request count, and a deterministic estimated initial load time.
Detailed limits live in `docs/performance-budgets.md`.

Frame-rate validation will use the existing debug/e2e browser state instead of
Phaser internals. The game publishes a rolling frame-rate sample when
`?debug=1` or `?e2e=1` is enabled. The accepted target is at least 50 average
FPS and at least 30 minimum rolling FPS over the latest 120 frames at the
960 x 540 game viewport after the scene settles.

## Consequences

- Agents and CI can validate asset size and load-time budgets with one npm
  command after a production build.
- The checker stays dependency-free and uses only Node APIs, reducing local
  security and maintenance burden.
- Source maps remain enabled for diagnostics but are tracked separately from
  runtime payload.
- Frame-rate checks have a stable browser-visible surface for future Playwright
  assertions, but the initial PR does not add heavier e2e coverage.
- Budget increases require a deliberate docs or ADR update instead of silent
  drift.

## Alternatives

- Use Lighthouse or browser tracing immediately. This would provide richer
  measurements, but it adds heavier tooling and is premature before the release
  packaging workflow exists.
- Check only final bundle size. This is simpler, but it misses source-map
  growth, request count, and load-time pressure.
- Add Playwright frame-rate assertions now. The debug surface is ready for that,
  but keeping this PR to deterministic unit and build-output validation reduces
  flake risk while other P4 smoke-test work proceeds separately.

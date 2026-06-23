# 0006. Production Performance Budgets

Status: Superseded
Date: 2026-06-22

Superseded by ADR `0019` on 2026-06-23. This ADR records the original P4
production budget checker. ADR `0019` owns the scalable P8.8 first-load,
lazy-load, visual-pack, atlas-page, and total runtime art/content budget model.

## Context

P4 needed concrete asset-size, load-time, and frame-rate budgets. The project
uses npm, Vite, TypeScript, Vitest, and Playwright, keeps `dist/` out of git,
and needs deterministic local/CI validation without new dependencies or
browser-only requirements.

P8.8 later split the original broad runtime output budgets into first-load
files, lazy-loaded chunks, visual asset packs, atlas pages, source maps, total
runtime art/content, and unchanged frame-rate targets. See ADR `0019`.

## Decision

Add `scripts/check-performance-budgets.mjs` and expose it as
`npm run performance:budgets`.

The original checker read generated `dist/` output and enforced runtime
payload, runtime assets, largest runtime file, source maps, total output,
runtime request count, and deterministic estimated initial load time. Current
limits live in `docs/performance-budgets.md` under the ADR `0019` model.

Frame-rate validation uses browser-visible debug/e2e state, not Phaser
internals. With `?debug=1` or `?e2e=1`, the game publishes rolling frame-rate
samples. Accepted target remains at least 50 average FPS and 30 minimum rolling
FPS over the latest 120 frames at the 960 x 540 game viewport after scene
settle.

## Consequences

- Agents/CI can validate production output with one npm command.
- The checker remains dependency-free Node code.
- Source maps stay enabled but tracked separately from runtime payload.
- Browser-visible FPS state enables future Playwright assertions without
  heavier initial e2e coverage.
- Budget increases require deliberate docs or ADR updates.
- First-load, lazy-load, visual-pack, atlas-page, and total runtime
  art/content budgets are now governed by ADR `0019`.

## Alternatives

- Lighthouse/browser tracing now: richer but heavier and premature.
- Check only final bundle size: simpler but misses source maps, requests, and
  load-time pressure.
- Add Playwright FPS assertions now: useful later, but higher flake risk for
  the initial deterministic budget PR.

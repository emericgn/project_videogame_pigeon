# P8.9 Asset Density Review

Implementation branch: `codex/p8-9-eight-asset-floor`

## Scope

- Adds at least 8 visible art asset instances to every gameplay zone listed in
  P8.9 plus `future_clean_city_order_route`.
- Adds eight-icon UI stamp strips to HUD, dialogue, quest log, inventory, map,
  pause, and completion overlay.
- Uses existing approved processed assets only. No source/external fallback
  assets were needed, so no `to update later` runtime tags were added.

## Evidence

- `screenshot-summary.json`: 24 gameplay screenshots and 14 UI screenshots.
- Gameplay debug summary: all checked gameplay zones report at least 8
  zone-level `worldVisuals`; `underFloor` is empty.
- Browser errors: 0.

## Validation

- `git diff --check`
- `jq empty assets/atlases/paris_paper_cutout/runtime-packs.json`
- `npm run typecheck`
- `npm run test -- tests/unit/visualTheme.test.ts`
- `npm run assets:validate`
- `npm run assets:atlas:check`
- `npm run performance:budgets`
- `npm run test:e2e -- tests/e2e/player-visual-asset.spec.ts`
- `npm run test:e2e -- tests/e2e/playable-loop.spec.ts -g "opens readable quest, inventory, map, and pause UI panels"`

## Known Gaps

- Assets remain project-approved only where manifest warnings say they are not
  commercial-ready.
- Screenshot generation needed an escalated Playwright launch after a sandboxed
  Chromium launch failed with a macOS Mach permission error.
- One parallel e2e attempt failed from a Playwright webServer port collision;
  the same UI smoke passed when rerun alone.

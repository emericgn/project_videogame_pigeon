# TODO.md

Ranked roadmap for the Paris pigeon 2.5D browser game.

Keep this file focused on current and near-future work. Completed history and
expanded blocked/future detail live in `docs/roadmap-history.md`.

## Active TODO

- [x] P8.8 Scalable visual performance budget model. Completed in
    `codex/p8-8-scalable-performance-budgets-2`; lands through PR.
    Goal is to support richer zone art, denser environment detail, and future
    visual-theme packs without blindly raising startup cost.
    - [x] P8.8.0 Measure current `main` budget headroom and document the
        baseline in `docs/performance-budgets.md`.
    - [x] P8.8.1 Update or supersede ADR `0006` before changing enforced
        limits. Separate first-load budgets, per-zone visual budgets, total
        runtime art/content budgets, source maps, and frame-rate targets.
        ADR `0019` now owns the P8.8 model; ADR `0006` is superseded for
        numeric budget structure.
    - [x] P8.8.2 Extend `scripts/check-performance-budgets.mjs` to report
        first-load files, lazy-loaded chunks, per-zone/theme pack totals,
        largest atlas/page, and total runtime output. Keep dependency-free
        unless an ADR justifies tooling.
    - [x] P8.8.3 Add grouping metadata through existing visual theme, atlas, or
        zone manifests so city, metro, nature, interiors, UI, and shared assets
        can be budgeted without hard-coded path exceptions.
        Uses visual asset packs in
        `assets/atlases/paris_paper_cutout/runtime-packs.json`.
    - [x] P8.8.4 Implement lazy loading and code splitting for richer zone
        visual packs before increasing startup payload.
    - [x] P8.8.5 Draft larger numeric limits for review: preserve current
        initial-load target, introduce per-zone visual budget around 512 KiB
        before audio for normal rich zones, require explicit hero-scene
        exceptions, and set a higher total runtime art/content ceiling.
        Accepted docs budget keeps 3.5 second estimated first load, sets 512
        KiB normal zone/theme packs and atlas pages, and sets 8 MiB total
        runtime art/content.
    - [x] P8.8.6 Validate with `npm run performance:budgets`, asset
        validation, desktop/mobile browser smoke screenshots, and debug FPS
        samples for dense city, metro, and nature scenes.
        Evidence: `npm run performance:budgets`, `npm run assets:validate`,
        `npm run assets:atlas:check`, e2e smoke, and
        `docs/review/p8-8-performance-validation/`.

## Future Queue

Expanded details for these planned/blocked items live in
`docs/roadmap-history.md`.

- [ ] P8.9 Post-budget asset experience enhancement. Blocked until P8.8 lands
    accepted larger zone/theme and total art/content budgets.
- [ ] P8.10 Zone composition and readability pass. Blocked until P8.9 has
    upgraded richer assets in first target zones.
- [ ] P8.11 Asset streaming and quality-tier pass. Blocked until P8.8 accepts
    separate first-load, per-zone/theme, and total runtime budgets.
- [ ] P8.12 Audio and ambience enrichment pass. Blocked until P8.8 includes
    audio-aware budget planning or a follow-up ADR accepts audio pack limits.
- [ ] P8.13 Interaction feedback polish pass. Blocked until P8.9 richer quest
    objects and P8.10 readability fixes exist.
- [ ] P8.14 Environmental storytelling pass. Blocked until P8.9 and P8.13
    establish richer assets and reliable feedback patterns.
- [ ] P8.15 Post-asset performance profiling and optimization pass. Blocked
    until P8.10-P8.14 land enough richer content to profile.
- [ ] P8.17 `BootScene.ts` context split and runtime modularization. Planned
    for later implementation; split the large scene file into narrow typed
    helpers/modules without changing gameplay behavior.

When new work is incomplete or blocked beyond these planned items, add an
unchecked item here with current status, remaining work, relevant
files/branches/PRs, validation run, blockers/risks, and next concrete step.

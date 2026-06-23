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

- [x] P8.9 Post-budget asset experience enhancement. Use P8.8 budget headroom
    to make every screen read as asset-rich, not rectangle-first.
    Completed on `codex/p8-9-eight-asset-floor`: every target gameplay and UI
    screen now reaches the 8-visible-asset floor. Processed approved assets
    covered the scope, so no source/external fallback asset needed a
    `to update later` runtime tag. Evidence lives in
    `docs/review/p8-9-asset-density/`.
    - [x] P8.9.0 Define the visible-asset floor and audit current coverage.
        Every gameplay, panel, overlay, and quest-zone screen must show at
        least 8 visible art asset instances in default desktop and mobile
        screenshots. Count sprites, atlas frames, image backgrounds, props,
        character sprites, item icons, and VFX. Do not count text, primitive
        rectangles, interaction rings, or the player body primitives. Prefer
        `assets/processed/**`; when no exact processed asset exists, choose
        the closest `assets/source/external/**` candidate, process/license it
        before runtime wiring, and tag the asset plan entry `to update later`.
    - [x] P8.9.1 Raise base gameplay screens to the 8-visible-asset floor.
        Cover `rue_des_miettes`, `cite_station_platform`,
        `bistro_crumbs_interior`, and `square_plume_park`. Initial candidate
        pools: processed street backdrops, green-zone props, street animals,
        station regulars, interior/glassblower props, UI/item icons, clouds,
        and VFX. Closest source fallback, tag `to update later`: street
        backgrounds, glassblower/interior packs, homeless/station character
        sheets, green-zone tileset, and icon packs under
        `assets/source/external/**`.
    - [x] P8.9.2 Raise quest-zone gameplay screens to the 8-visible-asset
        floor. Cover `bois_vincennes_night_clearing`,
        `catacombes_service_tunnels`, `zone_marais_gallery_terrasse`,
        `zone_quais_fanfare_bouquinistes`, `stalingrad_ticket_court`,
        `ratp_controller_corridor`, and `place_republique_strike`. Reuse
        processed cave, forest, bridge/water, crowd/animal, street, UI, item,
        crystal, mushroom, bones, bench, fountain, tree, bush, rock, envelope,
        scroll/book, and VFX assets first. Closest source fallback, tag
        `to update later`: cave/forest/isometric packs, bridges, paint icons,
        street backgrounds, station character sheets, and loot/icon packs under
        `assets/source/external/**`.
    - [x] P8.9.3 Raise UI screens to the 8-visible-asset floor. Cover HUD,
        dialogue panel, quest log, inventory, map, pause overlay, and
        completion overlay. Use the existing `ui-startup` atlas plus processed
        item icons where available; add panel-specific icon slots/stamps
        through theme data, not hard-coded drawing. Closest source fallback,
        tag `to update later`: fantasy UI, cyberpunk resource, mine, mineral,
        loot, undead loot, and paint icon packs under
        `assets/source/external/**`.
    - [x] P8.9.4 Implement density through data-driven visual theme packs.
        Extend `src/themes/defaultVisualTheme.ts`,
        `src/themes/parisPaperCutoutPacks/*`, atlas metadata, and
        `worldSprites`/UI asset mappings so each screen owns an explicit
        asset list and the same assets can be replaced later without touching
        runtime logic.
    - [x] P8.9.5 Validate asset-rich screens. Run `npm run assets:validate`,
        `npm run assets:atlas:check`, `npm run performance:budgets`, focused
        UI/gameplay smoke tests, and desktop/mobile screenshots for every
        screen above. Save evidence under `docs/review/` and call out any
        `to update later` assets, budget risks, visual overlap, or unreadable
        screen state.
- [ ] P8.10 Design-audit follow-up: player continuity, quest clarity, and
    readability. Based on the 2026-06-23 design audit screenshots and
    subagent review. Start with the player identity issue: the Crumb Courier
    pigeon with the red scarf must remain the main player character in every
    quest and zone. Current code points at `player-polished-pigeon-idle-256x256`
    and `player-polished-pigeon-run-256x256-sheet` as the player sprite, with a
    procedural fallback if player art is missing; investigate why any later
    quest screenshots or runtime paths show a different pigeon, then make the
    visual contract explicit and covered by e2e screenshots.
    - [ ] P8.10.0 Player continuity audit and fix. Verify fresh saves,
        zone-preloaded saves, post-Crumb saves, quest-bible route loads, mobile
        captures, and fallback paths all render the same red-scarf player.
        Document whether the mismatch comes from stale review screenshots,
        missing sprite loads, fallback rendering, save/appearance state, or
        quest-zone capture setup. Add a focused regression test using
        `window.__PARIS_PIGEON_DEBUG__.playerVisual` plus screenshots for at
        least Rue des Miettes, Bois, Catacombes, Stalingrad, RATP, and
        Republique.
    - [ ] P8.10.1 Mobile-first layout/readability. Replace the fixed shrunken
        16:9 portrait experience with a readable mobile layout: smaller or
        collapsible HUD, larger world area, readable objective text, and
        screenshot/text-size gates for HUD, quest log, inventory, map, pause,
        dialogue, and completion.
    - [ ] P8.10.2 Composition pass for all quest zones. Confirm the 8+ visible
        assets per screen improve readability instead of hiding exits, quest
        targets, dialogue, player pathing, or accessibility-critical text.
        Split oversized foreground bands, lower contrast where needed, and keep
        player/exit/target silhouettes clear in desktop and mobile captures.
    - [ ] P8.10.3 Paris identity pass. Replace generic filler where it weakens
        place identity. Add or wire 3-5 signature props per zone, such as
        bouquiniste boxes, instruments, cafe chair legs, RATP validator shapes,
        controller silhouettes, protest placards, banner ropes, speaker stacks,
        and loose cables.
    - [ ] P8.10.4 Quest-chain and next-hook cleanup. Decide whether the route is
        linear or branching. Fix the Quais/Table/Stalingrad hook mismatch so
        rewards, exits, unlocks, and quest-log objectives do not point backward
        or stale.
    - [ ] P8.10.5 Multi-target objective clarity. Split objectives or add
        explicit quest metadata for secondary targets such as the Quais score
        pages, Table Republic umbrella, and Stalingrad cleaner/scrap sequence
        so prompts, map/log entries, saves, and tests expose every required
        interaction.
    - [ ] P8.10.6 Interaction and progression feedback. Add no-target feedback,
        blocked-movement feedback, objective-complete/new-objective feedback,
        reward reveal, bag ping, and reduced-motion-safe captions or mirror
        updates. Cover with focused e2e checks.
    - [ ] P8.10.7 Tone and story-state pass. Rewrite Stalingrad labels/jokes so
        comedy targets station systems, signs, stamps, and bureaucracy rather
        than vulnerable identities. Strengthen Republique as a large strike
        against the president with a concrete decree/banner/object and visible
        world-state payoff.
    - [ ] P8.10.8 Accessibility and UI operability. Add DOM-operable controls or
        scoped native overlays for pause, quest log, inventory, and map; add
        quest-log paging/filtering for the full quest-bible set; seed reduced
        motion from `prefers-reduced-motion`; add visible audio captions beyond
        debug/mirror state.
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

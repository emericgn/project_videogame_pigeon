# TODO.md

Ranked roadmap for the Paris pigeon 2.5D browser game.

## Active TODO

- [ ] P8.7 Animated ambient actor pass. Current status: contract, asset import,
    runtime animation support, content actor metadata, and the first per-quest
    ambient actor roster are implemented on `p8-7-animated-ambient-actors`.
    Remaining work is PR review, merge, and cleanup notes.
    - [x] P8.7.0 Document the ambient actor visual-theme contract,
        reduced-motion expectations, save-state boundary, Stalingrad homeless
        pack tone constraint, and review evidence checklist.
    - [x] P8.7.1 Extend the typed visual-theme and content-facing contracts for
        non-interactive ambient actor placements. Keep IDs stable, validate
        target zones and approved sprite references, and document authoring
        rules before multiple agents depend on them.
    - [x] P8.7.2 Add runtime rendering for derived ambient actor instances.
        Actors must be depth-sorted, non-colliding, non-interactive, and
        excluded from quest progression, dialogue, inventory, and save/load
        state.
    - [x] P8.7.3 Wire a first small set of approved ambient actors through
        content and the default visual theme. Prefer existing approved project
        assets, keep frame counts mobile-safe, and avoid loading held or
        rejected art.
    - [x] P8.7.4 Run explicit tone review before any Stalingrad homeless pack
        actor appears in gameplay. Use those assets only as non-interactive
        ambient station texture, keep comedy aimed at systems and pigeon
        misunderstanding, and do not present people as combat enemies, loot
        sources, hazards, or cheap punchlines.
    - [x] P8.7.5 Respect the reduced-motion setting by replacing motion-heavy
        loops with static, slower, or low-amplitude variants without removing
        the readable scene composition.
    - [x] P8.7.6 Validate the pass with unit coverage for contract validation,
        browser checks for reduced motion and core quest play,
        `git diff --check`, and desktop/mobile screenshots saved under
        `docs/review/p8-7-ambient-actors/`.

- [ ] P8.8 Scalable visual performance budget model. Current status: planned.
    Goal is to support richer zone art, denser environment detail, and future
    visual-theme packs without blindly raising startup cost. Keep the initial
    playable load strict, but add explicit larger budgets for lazy-loaded
    zone/theme packs and total runtime art/content size.
    - [ ] P8.8.0 Measure current `main` budget headroom and document the
        baseline in `docs/performance-budgets.md`, including largest chunk,
        estimated initial load, runtime request count, runtime asset size,
        source-map size, and current atlas/page sizes.
    - [ ] P8.8.1 Update or supersede ADR `0006` before changing enforced
        limits. The decision should separate first-load budgets, per-zone
        visual budgets, total runtime art/content budgets, source maps, and
        frame-rate targets.
    - [ ] P8.8.2 Extend `scripts/check-performance-budgets.mjs` to report
        first-load files, lazy-loaded chunks, per-zone/theme pack totals,
        largest atlas/page, and total runtime output. Keep the checker
        dependency-free unless an ADR justifies new tooling.
    - [ ] P8.8.3 Add grouping metadata through existing visual theme, atlas, or
        zone manifests so city, metro, nature, interiors, UI, and shared assets
        can be budgeted without hard-coded path exceptions.
    - [ ] P8.8.4 Implement lazy loading and code splitting for richer zone
        visual packs before increasing the startup payload. Zone art, ambience,
        and optional effects should load on zone entry or prefetch at transition
        points, with clear fallbacks for missing assets.
    - [ ] P8.8.5 Draft larger numeric limits for review: preserve the current
        initial-load target by default, introduce a per-zone visual budget
        around 512 KiB before audio for normal rich zones, require explicit
        exceptions for hero scenes, and set a higher total runtime art/content
        ceiling separate from source maps.
    - [ ] P8.8.6 Validate with `npm run performance:budgets`, asset validation,
        desktop/mobile browser smoke screenshots, and debug FPS samples for
        dense city, metro, and nature scenes. Record expected tradeoffs and any
        approved budget increases in PR notes.

- [ ] P8.9 Post-budget asset experience enhancement. Current status: blocked
    until P8.8 lands with accepted larger zone/theme and total art/content
    budgets. Use the new headroom to make the playable experience feel richer,
    denser, and more specific without bypassing asset approval or lazy-loading
    boundaries.
    - [ ] P8.9.0 Pick the highest-impact zones and moments for asset upgrades:
        Paris streets/cafe terrasses, metro/RATP checks, Stalingrad station
        texture, Bois de Vincennes free party, Catacombes atmosphere, Marais
        gallery/cafe details, quais fanfare activity, and strike crowd detail.
    - [ ] P8.9.1 Prefer existing approved project assets and owner-approved
        external packs before generating originals. Update
        `assets/licenses/asset_manifest.json`, attribution, atlas metadata, and
        visual-theme references before any asset reaches gameplay.
    - [ ] P8.9.2 Add environment richness through layered backgrounds,
        reusable props, ambient actor variants, readable quest objects,
        localized visual jokes, UI icons, VFX, and transition details tied to
        authored zones and quests rather than hard-coded scene logic.
    - [ ] P8.9.3 Keep the richer visuals modular and replaceable: content packs
        choose placement and story meaning, visual themes own sprite/atlas and
        animation definitions, and runtime code only loads validated theme data.
    - [ ] P8.9.4 Validate each upgrade against the new budgets with asset
        validation, atlas checks, `npm run performance:budgets`, desktop/mobile
        screenshots, and debug FPS samples for the affected zones.

- [ ] P8.10 Zone composition and readability pass. Current status: blocked
    until P8.9 has added richer assets to at least the first target zones.
    Goal is to make dense scenes easier to read, prettier in screenshots, and
    more playable on desktop and mobile without adding new gameplay systems.
    Keep changes in visual theme data, zone content, and review docs unless a
    small runtime layout fix is proven necessary.
    - [ ] P8.10.0 Create a zone-composition review matrix covering Paris
        streets/cafe terrasses, metro/RATP checks, Stalingrad, Bois de
        Vincennes, Catacombes, Marais gallery/cafe, quais fanfare, and
        Republique strike. Track exits, paths, quest objects, interactables,
        blockers, ambient actors, foreground occlusion, and mobile readability.
    - [ ] P8.10.1 Improve depth layering and silhouettes for dense scenes:
        separate walkable routes from decorative clutter, keep quest targets
        visible at the 960 x 540 viewport, and ensure foreground detail never
        hides prompts, exits, hazards, or objective feedback.
    - [ ] P8.10.2 Add composition rules or theme metadata where repeated
        problems appear, such as depth bands, prop density limits, foreground
        masks, safe prompt zones, or per-zone readability notes. Document any
        durable contract changes before multiple agents depend on them.
    - [ ] P8.10.3 Capture before/after desktop and mobile screenshots for each
        revised zone under a focused `docs/review/` folder, with notes on what
        changed and which gameplay object each composition choice supports.
    - [ ] P8.10.4 Validate with focused browser smoke checks for movement,
        interaction prompts, reduced motion, quest progress, and UI overlap in
        every touched zone. Run relevant unit tests when theme or content
        contracts change.
    - [ ] P8.10.5 Follow-up: convert any repeated readability failure into a
        validation rule, screenshot checklist item, or future TODO rather than
        relying on one-off visual judgment.

- [ ] P8.11 Asset streaming and quality-tier pass. Current status: blocked
    until P8.8 has accepted separate first-load, per-zone/theme, and total
    runtime budgets. Goal is to keep the richer game fast by loading the right
    assets at the right time, with explicit fallbacks for constrained devices.
    - [ ] P8.11.0 Audit current asset loading in `src/scenes/BootScene.ts`,
        visual theme manifests, atlas groups, and Vite output. Identify
        startup assets, shared assets, zone-only assets, optional polish
        assets, and any duplicate texture loads.
    - [ ] P8.11.1 Define a data-driven load boundary contract for shared,
        per-zone, per-theme, UI, audio, and optional effect packs. Keep content
        packs referencing stable IDs; runtime loaders should resolve validated
        theme/audio metadata rather than hard-coded file paths.
    - [ ] P8.11.2 Implement or plan transition preloading for zone changes:
        load upcoming zone packs before the player enters, expose readable
        loading/fallback state, and avoid blocking input longer than the
        accepted budget allows.
    - [ ] P8.11.3 Add quality-tier metadata for optional visual density, such
        as normal and reduced-density prop sets, ambient actor counts, VFX
        intensity, background layer count, and animation-frame choices. Tie this
        to existing reduced-motion/accessibility settings where relevant.
    - [ ] P8.11.4 Extend performance reporting so PRs can show startup payload,
        per-zone pack size, loaded texture count, request count, and estimated
        load time before and after the streaming change.
    - [ ] P8.11.5 Validate with `npm run performance:budgets`, asset atlas
        checks, dense-zone browser smoke tests, reload/zone-transition tests,
        and debug FPS samples on desktop and mobile viewport sizes.
    - [ ] P8.11.6 Follow-up: document the streaming contract and quality-tier
        authoring rules so future asset-heavy PRs do not regress first-load
        performance or mobile readability.

- [ ] P8.12 Audio and ambience enrichment pass. Current status: blocked until
    P8.8 includes audio-aware budget planning or a follow-up ADR accepts audio
    pack limits. Goal is to make richer visuals feel alive with replaceable
    audio-theme data, not hard-coded scene sound calls.
    - [ ] P8.12.0 Audit existing audio theme contracts, cue IDs, quest
        `play-cue` effects, subtitle/caption surfaces, and any missing audio
        docs. Identify which current zones have silence, repeated cues, or no
        semantic audio captions.
    - [ ] P8.12.1 Define per-zone ambience, music, stingers, UI sounds, quest
        feedback sounds, and transition cues in audio-theme data. Keep content
        packs choosing logical cue IDs and keep runtime code resolving those IDs
        through the active audio theme.
    - [ ] P8.12.2 Add or plan audio asset approval rules equivalent to visual
        assets: source records, license or owner approval, attribution,
        project/commercial scope, file-size budgets, and runtime pack grouping.
    - [ ] P8.12.3 Implement an initial rich audio slice for two contrasting
        zones, such as metro/Stalingrad and Bois de Vincennes, including
        ambience loops, short interaction feedback, quest-state changes, and
        captions for story-relevant sounds.
    - [ ] P8.12.4 Add settings coverage for volume, mute, subtitles/captions,
        and reduced-motion-adjacent concerns such as avoiding harsh repeated
        stingers. Ensure the DOM accessibility mirror can expose important
        audio captions when needed.
    - [ ] P8.12.5 Validate with browser smoke tests for cue dispatch,
        mute/subtitle behavior, zone transitions, save/load continuity where
        relevant, and production budgets that include or separately report audio
        payload.
    - [ ] P8.12.6 Follow-up: add an audio review checklist under `docs/` so
        later agents can evaluate mood, repetition, accessibility, file size,
        and licensing before merging new audio packs.

- [ ] P8.13 Interaction feedback polish pass. Current status: blocked until
    P8.9 has richer quest objects and P8.10 has resolved major readability
    issues. Goal is to make every player action feel acknowledged through
    concise visual, audio, UI, and quest-state feedback.
    - [ ] P8.13.0 Inventory all player-facing actions in the current build:
        movement, interact, dialogue advance, quest-object use, inventory open,
        map/quest log open, pause/settings, reward pickup, unavailable action,
        objective complete, and zone transition.
    - [ ] P8.13.1 Define feedback states for each action: available, focused,
        pressed, accepted, unavailable, completed, failed, and changed-world
        where relevant. Keep authored text and cue IDs in content/audio/theme
        data rather than engine code.
    - [ ] P8.13.2 Add polished but budget-safe feedback assets and theme data:
        prompt highlights, small VFX bursts, icon states, animation tags,
        quest-object state changes, and optional audio cues. Reuse approved
        assets before importing or generating new ones.
    - [ ] P8.13.3 Improve UI feedback for quest progress, inventory rewards,
        map objective changes, and dialogue transitions. Preserve keyboard-only
        play, screen-reader mirror text, subtitles, and mobile readability.
    - [ ] P8.13.4 Add deterministic unit coverage for feedback state mapping
        and content/theme validation where possible. Add focused Playwright
        checks for the most important player actions and panel transitions.
    - [ ] P8.13.5 Validate with desktop/mobile screenshots or short evidence
        captures for success, unavailable action, objective completion, reward,
        and changed-world feedback in at least three representative zones.
    - [ ] P8.13.6 Follow-up: record any feedback pattern that should become a
        reusable component or theme contract instead of duplicating one-off
        prompt, VFX, or UI behavior per quest.

- [ ] P8.14 Environmental storytelling pass. Current status: blocked until
    P8.9 and P8.13 establish richer assets and reliable feedback patterns.
    Goal is to make each quest's philosophy, comedy, and before/after state
    visible in the world through authored content and replaceable theme assets.
    - [ ] P8.14.0 Create an environmental storytelling matrix for each quest
        bible slice. For every zone, identify the philosophical question,
        visible obstacle, clue, reward/world change, next hook, recurring joke,
        and assets or ambience needed to show those beats without exposition.
    - [ ] P8.14.1 Add authored before/after world-state variants for selected
        quest moments: moved props, changed crowd posture, new signs, unlocked
        route clues, altered ambience, NPC reactions, or visible evidence of
        the player's choice. Keep state driven by quest flags and content data.
    - [ ] P8.14.2 Use small, specific Paris details instead of generic
        decoration: cafe terrace rituals, metro signage, RATP control logic,
        gallery labels, strike placards, quais music clutter, Catacombes
        memory markers, and Bois de Vincennes party traces.
    - [ ] P8.14.3 Keep rough-edged settings within accepted tone constraints.
        For Stalingrad, comedy should target systems, broken signs, public
        certainty, and pigeon misunderstanding, not people as targets or
        hazards.
    - [ ] P8.14.4 Extend content/theme validation so world-state variants
        reference approved assets, stable quest flags, valid zones, and
        fallback visuals for incomplete or reduced-density states.
    - [ ] P8.14.5 Validate with full quest-bible browser playthroughs, save/load
        checks around changed world states, screenshots for before/after beats,
        and accessibility text for any story information conveyed visually.
    - [ ] P8.14.6 Follow-up: update `docs/paris-quest-bible.md` or focused
        review docs with accepted environmental storytelling patterns so future
        quests express philosophy through play, space, and consequences.

- [ ] P8.15 Post-asset performance profiling and optimization pass. Current
    status: blocked until P8.10 through P8.14 have landed enough richer content
    to profile. Goal is to optimize based on measured dense-scene behavior,
    not assumptions, while preserving the improved look and feel.
    - [ ] P8.15.0 Define a repeatable profiling route that covers startup,
        zone transitions, dense city street/cafe, metro/Stalingrad, Bois de
        Vincennes, Catacombes, Marais, quais, Republique strike, UI-heavy play,
        and save/load return to a dense scene.
    - [ ] P8.15.1 Extend debug or e2e-visible performance state if needed to
        capture average FPS, minimum rolling FPS, sampled frames, loaded
        texture count, active animation count, asset pack IDs, request count,
        and estimated memory/load pressure without reaching into Phaser
        internals from tests.
    - [ ] P8.15.2 Run profiling before optimizations and record results in
        `docs/testing/player-behavior/` or a focused `docs/review/` folder.
        Include desktop and mobile viewport evidence plus production budget
        reports for the same commit.
    - [ ] P8.15.3 Optimize the highest-impact bottlenecks first: oversized
        atlases, duplicate loads, excessive animation frames, too many ambient
        actors, over-dense foreground props, unnecessary source-map growth, or
        expensive UI/debug work in normal play.
    - [ ] P8.15.4 Preserve quality while optimizing: prefer atlas regrouping,
        lazy loading, density tiers, frame trimming, reused props, and
        measured animation reductions over broad visual downgrades.
    - [ ] P8.15.5 Add regression checks for any repeated performance issue,
        such as a budget checker assertion, Playwright smoke assertion, asset
        validation rule, or documented manual profiling checklist.
    - [ ] P8.15.6 Validate with `npm run performance:budgets`, relevant unit and
        e2e tests, dense-scene FPS samples, screenshots confirming no visual
        regression, and PR notes listing remaining known hot spots.

- [ ] P8.16 Agent documentation context compression. Current status: planned.
    Goal is to reduce context-window cost when agents load the codebase by
    shortening ADRs and agent-heavy Markdown while preserving the same
    decisions, requirements, safety posture, and project meaning.
    - [ ] P8.16.0 Inventory Markdown that agents commonly load, including
        `AGENTS.md`, `TODO.md`, `docs/adr/`, asset workflow docs, testing
        checklists, and handoff/review guides. Classify each file as
        agent-only, mixed human/agent, or user-facing; compress only ADRs and
        mostly agent-facing docs unless the owner approves broader edits.
    - [ ] P8.16.1 Define meaning-preservation rules before rewriting text:
        retain ADR status/date/decision intent, MUST-level workflow and
        security requirements, GitHub identity isolation, dependency and asset
        approval gates, modular engine/content/theme/audio boundaries, quest
        tone constraints, file paths, commands, IDs, and links.
    - [ ] P8.16.2 Compress accepted ADRs and agent-heavy Markdown in small
        batches. Prefer tighter sentences, deduplicated repeated context,
        tables or bullets where clearer, and references to canonical docs;
        avoid replacing local requirements with vague summaries.
    - [ ] P8.16.3 Keep key-change rules intact. Any proposed semantic change to
        architecture, security, workflow, dependencies, tooling defaults,
        public exposure, or agent autonomy needs normal confirmation and an ADR
        update where required; pure wording compression should not change
        behavior.
    - [ ] P8.16.4 Validate each batch with `git diff --check`, Markdown link or
        reference checks where available, and a before/after word-count report
        for every touched file. Include a reviewer checklist mapping preserved
        ADR decisions and agent instructions to the compressed text.
    - [ ] P8.16.5 Update PR notes with files compressed, word-count reduction,
        validation run, known residual verbosity, and any docs intentionally
        left uncompressed because they are content, player-facing, or still
        actively changing.

When new work is incomplete or blocked beyond these planned items, add an
unchecked item here with the current status, remaining work, relevant files or
branches, validation already run, known blockers, and the next concrete step.

## Completed Roadmap Summary

Detailed implementation history lives in git, pull requests, ADRs, and the
focused docs referenced below. Keep this section compact; add new unchecked
items under `Active TODO` instead of expanding old completed subtasks.

- [x] P0-P2 Foundation, core prototype, and modular systems. Established the
  Phaser/TypeScript architecture, npm/Vite/Vitest/ESLint/Playwright stack,
  branch/PR workflow, base docs, content/theme/audio/save/player/equipment
  contracts, first playable Paris street movement prototype, quest/dialogue and
  save/load loop, data-driven content loading, replaceable theme/audio packs,
  player customization, inventory, and content validation tests.
- [x] P3 Game feel and pixel-art presentation. Added readable HUD, quest log,
  inventory, dialogue, map, pause/settings UI, city/metro/restaurant/nature
  slices, story arc, movement/audio polish, accessibility settings, cohesive
  pixel-art direction/assets/UI skin, art review checklist, and screenshots in
  `docs/review/p3-graphics/`.
- [x] P4 Production foundations. Added browser smoke tests, performance budgets,
  accessibility review and keyboard playthrough checks, localization pipeline,
  package-only release workflow, and content authoring guidance.
- [x] P5 Adventure and quest design. Created `docs/paris-quest-bible.md`,
  repeatable short-session quest structure, philosophical and tone guidance,
  quest review checklist, generic quest runtime, Crumb Courier compatibility,
  Table Republic slice, remaining quest-bible vertical slices, and visual-branch
  coordination notes. Detailed architecture is governed by ADR `0007`, ADR
  `0008`, and ADR `0010`.
- [x] P6 Pixel-art asset workflow through the first external runtime passes.
  Established source/processed/atlas/license folders, project/commercial
  approval split, generated-asset fallback policy, owner review docs, 32rogues
  crop workflow, quest-by-quest reuse plan, atlas groups, safe decorative runtime
  wiring, deterministic local atlas packing, first packed-atlas runtime group,
  imported and wired CraftPix batches 1 and 2 for this personal non-commercial
  project, kept held/rejected/generated assets out of gameplay, added the visual
  asset import guide, and removed generated processed art from runtime
  eligibility. Key docs: `docs/ART_DIRECTION.md`, `docs/PIXEL_ART_RULES.md`,
  `docs/ASSET_PIPELINE.md`, `docs/P6_QUEST_ASSET_REUSE_PLAN.md`,
  `docs/P6_32ROGUES_CROP_BATCH_PLAN.md`,
  `docs/P6_32ROGUES_CROP_REVIEW.md`, `docs/EXTERNAL_ASSET_IMPORTS.md`,
  `docs/EXTERNAL_ASSET_WANTED_LIST.md`, and
  `VISUAL_ASSET_IMPORT_GUIDE.md`. Key ADRs: ADR `0009`, ADR `0012`, and ADR
  `0013`.
- [x] P7 Player behavior testing. Added report template/index, completed
  fresh-player, roaming, interaction, quest-abuse, UI-heavy, save/load,
  accessibility, viewport/device, performance-feel, and content-consistency
  playthroughs; fixed high-risk findings; converted repeated risks into
  automated coverage; and recorded the 2026-06-23 pass in
  `docs/testing/player-behavior/2026-06-23-fresh-player.md`.
- [x] P8 Production readiness follow-up. Completed portrait UI readability, DOM
  accessibility mirror, generic quest `play-cue` effect handling, asset-loading
  headroom, full quest-bible no-debug smoke, and obsolete comment/code audit.
  Evidence: `docs/testing/player-behavior/2026-06-23-p8-production-readiness.md`,
  `docs/testing/accessibility.md`, ADR `0014`, and focused tests under
  `tests/e2e/` and `tests/unit/`.

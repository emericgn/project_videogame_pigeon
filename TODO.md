## Active TODO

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

## New Enhancement Tasks

- [ ] E1. Dialog System Refinement. Improve dialogue presentation with enhanced visual styling, speaker identification, and flow controls.
  - **Context**: The current dialogue system in BootScene.ts uses a basic panel design but lacks sophisticated visual feedback and readability improvements.
  - **Files to modify**: src/scenes/BootScene.ts
  - **Implementation details**: 
    - Enhance createPanelBackground to support more visually rich dialog panels
    - Improve speaker identification with character-specific styling
    - Add better dialogue pacing controls and user experience improvements
    - Implement dialogue persistence across scene transitions

- [ ] E2. Visual UI and Graphical Experience Upgrade
  - **Context**: The UI system relies on uiFont, uiHexColor, and createPanelBackground functions that need enhancement for richer visual experience.
  - **Files to modify**: src/scenes/BootScene.ts, potentially src/themes/
  - **Implementation details**:
    - Upgrade panel styling with enhanced visual elements
    - Refine color scheme using uiHexColor for consistent theming
    - Improve font handling through uiFont for better readability
    - Add visual feedback for interactive UI elements

- [ ] E3. Mobile Layout and Readability Optimization
  - **Context**: Current mobile experience uses fixed portrait mode that could be more flexible and readable.
  - **Files to modify**: src/scenes/BootScene.ts
  - **Implementation details**:
    - Optimize portrait mode layouts using existing PORTRAIT_UI_BREAKPOINT logic
    - Adjust HUD sizing and positioning for better mobile gameplay
    - Improve text scaling across different screen sizes and orientations
    - Enhance touch interaction areas for responsive mobile experience

- [ ] E4. Overall Player Experience Refinements
  - **Context**: Game needs enhanced accessibility, feedback mechanisms, and quest clarity.
  - **Files to modify**: src/scenes/BootScene.ts, src/runtime/, potentially src/content/
  - **Implementation details**:
    - Implement accessibility features including reduced motion support
    - Add progress feedback for objectives, rewards, and interactions
    - Improve quest clarity with visual indicators and objective displays
    - Enhance audio/visual feedback for player actions and game events

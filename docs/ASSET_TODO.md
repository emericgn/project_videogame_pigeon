# Asset TODO

Prioritized vertical-slice backlog for beautiful, mobile-readable pixel art.
Statuses used in this backlog are `missing`, `draft`, or `approved`. No item
may move to `approved` until its processed file exists, provenance is recorded
in `assets/licenses/asset_manifest.json`, required attribution is recorded, and
`approved_for_project_use` is `true`. A future commercial release also requires
`approved_for_commercial_use` to be `true`.

Current implementation status: the first curated external batch and CraftPix
batch1 are imported and classified in `docs/EXTERNAL_ASSET_IMPORTS.md`. Those
assets are preferred over generated drafts when they fit the scene. Generated
P6.22 player pose drafts and P6.23 quest/environment packs remain archived
fallback material only. The default visual theme no longer wires generated
player PNGs into gameplay; the existing procedural pigeon renderer stays active
until an imported or owner-approved external player pack is selected. Selected
project-approved external assets are wired as decorative-only world overlays.

Owner visual review and the per-quest imported-asset reuse subtasks are tracked
in `docs/P6_QUEST_ASSET_REUSE_PLAN.md`. Treat that plan as the next selection
guide before cropping sheets, building atlases, or wiring visual themes.
Exact promoted/held/rejected crop decisions are recorded in
`assets/atlases/paris_paper_cutout/asset-selections.json`; reviewed atlas group
metadata is recorded in `assets/atlases/paris_paper_cutout/atlas-groups.json`.

## Curated External Review Queue

| Group | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Bois de Vincennes forest set | P0 | approved | 32 x 32 tiles plus prop sheets | Owner visual review says KipperFalcon forest tiles, leaves, rocks, and trees fit now; still needs atlas/layout/runtime work before gameplay wiring. |
| Catacombes cave set | P0 | approved | 32 x 32 tiles plus prop sheets | Owner visual review says KipperFalcon cave tiles, decorations, and minerals fit now; use these before generated Catacombes drafts. |
| Interior isometric set | P1 | approved | 96 x 96 floor atlas, 704 x 520 wall atlas | Owner visual review says this fits cafe, metro, and station blockouts; needs layout test before runtime use. |
| Puzzle trap set | P1 | approved | trap animation sheets | Foozle trap sheets are readable and project/commercial approved; use sparingly for light environmental puzzles. |
| UI icon candidates | P1 | approved | 32 x 32 icons | Promoted CraftPix cyber icons 01/08/33, undead icon 07, and mineral icons 01/10; icon 19 and mismatched fantasy icons stay rejected or held in `asset-selections.json`. Do not replace the main UI skin wholesale. |
| Creature/enemy candidates | P2 | draft | mixed sheets | Exact 32rogues animal and rogue cells are selected for future derivative crops; whole sheets are not runtime art. Critters and CraftPix owlet sheets stay on hold. |
| Movement dust VFX | P2 | approved | 32 x 32 animation frames | CraftPix walk dust frames 0-5 and jump dust frames 0-2 are promoted; jump frames 3-4 stay rejected for mobile readability. |
| CraftPix batch1 runtime decor | P1 | approved | 32-128 px props/VFX | `craftpix-topdown-tree-plain-2`, `craftpix-topdown-tree-broken-4`, `craftpix-undead-bones-6`, `craftpix-crystal-yellow-3`, `craftpix-ruins-brown-gray-2`, and `craftpix-glassblower-light-animation-sheet` frame 0 are wired as decorative-only overlays. |
| CraftPix path and road candidates | P1 | approved | connected 16 px tile chunks | Road/path sheets are imported and grouped in `batch1-path-candidates`; crop exact chunks before runtime use. The duplicate road zip is intentionally not imported separately. |
| CraftPix bridge and water candidates | P2 | draft | large prop atlas and water sheets | Promising Seine/Bois crossing material, but held until bridge pieces and water animation frame sizes are selected. |
| CraftPix fantasy UI and glassblower crops | P2 | draft | 16/32 px icons and interior sheets | Whole sheets are imported only for future exact-cell review; avoid fantasy weapons, armor, spell, skull, rustic exterior, and forge-heavy pieces unless a quest needs them. |
| CraftPix cursed/undead tone-risk candidates | P2 | draft | mixed sheets and props | Neutral bones, crystals, rubble, and rocks can support Catacombes after review; body-horror plants, veins, eye plants, fetuses, graves, liches, dead arms, and skull-heavy metro/RATP use stay held or rejected. |

## Player

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Idle | P0 | draft | 32 x 48 px | Retired generated-original asset remains archived at `assets/processed/characters/player-idle-32x48.png`; not approved for gameplay/runtime wiring after P6.12. |
| Run | P0 | draft | 6 frames, 32 x 48 px each | Retired generated-original sheet remains archived at `assets/processed/characters/player-run-32x48-sheet.png`; not approved for gameplay/runtime wiring after P6.12. |
| Attack | P0 | draft | 4 frames, 64 x 64 px each | Retired generated-original sheet remains archived at `assets/processed/characters/player-attack-sword-64x64-sheet.png`; not approved for gameplay/runtime wiring after P6.12. |
| Interact | P0 | draft | 4 frames, 48 x 64 px each | Draft exists at `assets/processed/characters/player-interact-48x64-sheet.png`; source and pivot metadata are recorded for owner review. |
| Peck | P0 | draft | 4 frames, 48 x 64 px each | Draft exists at `assets/processed/characters/player-peck-48x64-sheet.png`; intended for crumbs, switches, route tags, and clue taps. |
| Carry | P0 | draft | 6 frames, 48 x 64 px each | Draft exists at `assets/processed/characters/player-carry-48x64-sheet.png`; generic item-holding posture with stable pivot. |
| Success | P1 | draft | 4 frames, 48 x 64 px each | Draft exists at `assets/processed/characters/player-success-48x64-sheet.png`; compact reward feedback without covering prompts. |
| Hurt/fail | P1 | draft | 4 frames, 48 x 64 px each | Draft exists at `assets/processed/characters/player-hurt-fail-48x64-sheet.png`; short readable flinch for hazards and failed puzzle attempts. |
| Death/faint | P1 | draft | 5 frames, 48 x 64 px each | Draft exists at `assets/processed/characters/player-death-48x64-sheet.png`; non-graphic failure pose suitable for the game’s comic tone. |
| Optional dash or roll | P2 | missing | 32 x 48 px or 48 x 64 px | Reserved until movement/combat design explicitly needs it; do not generate or wire by default. |

## Simple Enemies

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Slime/chaser enemy idle | P0 | draft | 32 x 32 px | Draft sheet exists at `assets/processed/enemies/enemy-slime-32x32-sheet.png`. |
| Slime/chaser enemy move | P0 | draft | 32 x 32 px | Draft sheet includes movement-like frames; needs behavior-specific review. |
| Slime/chaser enemy windup | P0 | draft | 32 x 32 px | Draft sheet includes stretched frames that can become windup. |
| Slime/chaser enemy attack | P0 | missing | 32 x 32 px | Needs clear active frame and recovery frame. |
| Slime/chaser enemy hurt | P1 | missing | 32 x 32 px | Needs readable hit response. |
| Slime/chaser enemy death | P1 | missing | 32 x 32 px | Pair with enemy death puff VFX. |
| Bat/flying enemy idle | P1 | missing | 32 x 32 px | Keep wing silhouette readable over backgrounds. |
| Bat/flying enemy move | P1 | missing | 32 x 32 px | Loopable flight with stable pivot. |
| Bat/flying enemy windup | P1 | missing | 32 x 32 px | Compress or hover pause before attack. |
| Bat/flying enemy attack | P1 | missing | 32 x 32 px | Must show danger direction. |
| Bat/flying enemy hurt | P2 | missing | 32 x 32 px | Use small flash or wing droop. |
| Bat/flying enemy death | P2 | missing | 32 x 32 px | Keep non-graphic and brief. |
| Guard/melee enemy idle | P1 | missing | 48 x 48 px or 64 x 64 px | Local Paris/social obstacle variant; no protected uniforms/logos. |
| Guard/melee enemy move | P1 | missing | 48 x 48 px or 64 x 64 px | Strong direction and ground contact. |
| Guard/melee enemy windup | P1 | missing | 48 x 48 px or 64 x 64 px | Telegraph must align with hit area. |
| Guard/melee enemy attack | P1 | missing | 48 x 48 px or 64 x 64 px | Clear active frame for simple real-time battles. |
| Guard/melee enemy hurt | P2 | missing | 48 x 48 px or 64 x 64 px | Readable but not noisy. |
| Guard/melee enemy death | P2 | missing | 48 x 48 px or 64 x 64 px | Use comic retreat or puff rather than gore. |
| Quest social-obstacle coverage sheet | P0 | draft | 8 cells, 32 x 48 px each | Draft exists at `assets/processed/enemies/quest-social-obstacles-32x48-sheet.png`; split into final NPC/obstacle assets per setting later. |

## Combat VFX

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Sword slash arc | P0 | draft | 64 x 64 px sheet | Draft exists at `assets/processed/vfx/slash-arc-64x64-sheet.png`. |
| Hit spark | P0 | draft | 32 x 32 px sheet | Draft exists at `assets/processed/vfx/hit-spark-32x32-sheet.png`. |
| Damage flash | P1 | missing | metadata or 32 x 32 px tokens | Reduced-motion friendly; avoid full-screen flashing. |
| Enemy death puff | P1 | missing | 32 x 32 px sheet | Pair with simple enemy death states. |
| Small pickup sparkle | P1 | missing | 32 x 32 px sheet | Short reward feedback that does not cover prompts. |
| Quest feedback coverage sheet | P1 | draft | 8 cells, 32 x 32 px each | Draft exists at `assets/processed/vfx/quest-feedback-vfx-32x32-sheet.png`; use as visual planning only until each effect is reviewed. |

## Puzzle Objects

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Pressure plate | P0 | draft | 32 x 32 px | Draft exists at `assets/processed/puzzles/pressure-plate-32x32.png`. |
| Pushable block | P0 | draft | 32 x 32 px | Draft exists at `assets/processed/puzzles/push-block-32x32.png`. |
| Lever | P0 | missing | 32 x 32 px | Needs on/off states. |
| Locked door | P0 | draft | 64 x 64 px | Draft exists at `assets/processed/puzzles/locked-door-64x64.png`. |
| Key | P0 | draft | 16 x 16 px | Draft UI/item icon exists at `assets/processed/ui/key-icon-16x16.png`. |
| Crystal switch | P1 | missing | 32 x 32 px | Needs inactive, active, and completed states. |
| Bridge/platform | P1 | missing | 64 x 64 px or tile piece set | Collision authored separately from pixels. |
| Treasure chest | P1 | missing | 32 x 32 px or 64 x 64 px | Closed/open states and pickup sparkle hook. |
| Quest landmark prop coverage sheet | P0 | draft | 8 cells, 32 x 32 px each | Draft exists at `assets/processed/props/quest-landmark-props-32x32-sheet.png`; covers one readable prop concept per quest-bible setting. |

## Environment

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Forest tileset | P1 | missing | 32 x 32 px tiles | Nature zone baseline with readable paths and blockers. |
| Ruins tileset | P1 | missing | 32 x 32 px tiles | Supports mysterious, slightly magical exploration. |
| Village props | P0 | missing | 16 x 16, 32 x 32, or 64 x 64 px | Reusable crates, barrels, signs, tables, chairs, and crumbs. |
| Cave props | P1 | missing | 16 x 16, 32 x 32, or 64 x 64 px | Rocks, lanterns, roots, markers, and blockers. |
| Doors and gates | P0 | draft | 64 x 64 px | Locked-door draft exists; need additional open/gate variants. |
| Foreground plants | P1 | missing | 32 x 32 px or 64 x 64 px | Must not hide gameplay-critical objects. |
| Background layers | P1 | missing | viewport-width layers | Far and mid backgrounds for 2.5D zones; lazy-load by biome. |
| Paris biome tileset coverage sheet | P0 | draft | 8 cells, 32 x 32 px each | Draft exists at `assets/processed/tilesets/paris-biome-tileset-32x32-sheet.png`; split into complete tilesets before runtime use. |
| Quest background coverage strip | P1 | draft | 960 x 270 px | Draft exists at `assets/processed/backgrounds/paris-quest-background-layers-960x270.png`; convert into far/mid/background layers per biome later. |

## UI

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Hearts | P0 | draft | 16 x 16 px | Draft exists at `assets/processed/ui/heart-full-16x16.png`. |
| Coins | P0 | draft | 16 x 16 px | Draft exists at `assets/processed/ui/coin-icon-16x16.png`. |
| Keys | P0 | draft | 16 x 16 px | Draft exists at `assets/processed/ui/key-icon-16x16.png`. |
| Potion | P1 | missing | 16 x 16 px or 32 x 32 px | Keep silhouette distinct from key/coin. |
| Sword icon | P0 | missing | 16 x 16 px or 32 x 32 px | Must match attack button and combat HUD language. |
| Attack button | P0 | missing | 32 x 32 px | Touch-control readable; no text baked into icon. |
| Interact button | P0 | missing | 32 x 32 px | Distinct from attack; works over busy backgrounds. |
| Inventory slot | P1 | missing | 32 x 32 px or 64 x 64 px | Default, focused, active, disabled, and new-item states. |
| Quest marker | P0 | missing | 32 x 32 px | Available, active, complete, and blocked variants. |
| Quest marker coverage sheet | P0 | draft | 8 cells, 32 x 32 px each | Draft exists at `assets/processed/ui/quest-marker-icons-32x32-sheet.png`; covers map/marker concepts for all quest-bible settings. |

## Quest-Bible Setting Coverage

Use these rows to split the next asset pass by family and by location. The
first-pass coverage sheets above count as planning drafts only; they do not
replace final separated assets, owner approval, atlases, or runtime wiring.

### Player Setting Variants

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | missing | Add night/free-party pigeon readability pass with bass-map carry, cable-tug, crate-hop, and subtle party-light accents. |
| Catacombes | P0 | missing | Add underground pigeon variants for candle inspection, quiet perch, permit-fragment pickup, and damp-stone contrast. |
| Le Marais cafe/gallery | P0 | missing | Add social-stealth poses for plinth posing, espresso moustache disguise, ribbon carry, and gallery-facing direction reads. |
| Seine fanfare | P0 | missing | Add river traversal and score-carry poses for rope hops, page pecks, instrument-case perches, and horn-timing cues. |
| Terrasses | P0 | missing | Add table-lane movement, stamped-score carry, umbrella-cover, chalkboard push, and waiter-path timing poses. |
| Stalingrad | P0 | missing | Add station-navigation poses for route-scrap pickup, bench/railing hops, cleaner-spray avoidance, and low-light silhouette. |
| RATP checkpoint | P0 | missing | Add social-stealth poses for validator pecking, decoy-ticket carry, commuter-shadowing, and inspection-cone timing. |
| Republique strike | P0 | missing | Add crowd-crossing poses for sign perches, route-tag delivery, banner-rope redirects, and strike-signal success feedback. |

### Enemies And Social Obstacles

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | draft | Draft exists at `assets/processed/enemies/bois-de-vincennes-free-party-social-obstacles-32x48-sheet.png`; refine dancers, dogs, speaker-stack blockers, cable hazards, and battery-crate rhythms during owner review. |
| Catacombes | P0 | draft | Draft exists at `assets/processed/enemies/catacombes-bass-below-social-obstacles-32x48-sheet.png`; refine municipal workers, warning-sign hazards, gravel-noise blockers, and ossuary route pressure shapes. |
| Le Marais cafe/gallery | P0 | draft | Draft exists at `assets/processed/enemies/cafe-marais-gallery-gaze-social-obstacles-32x48-sheet.png`; refine fashionistas, gallery assistant, cafe staff, critic crowd, and off-brand entrance blockers without protected logos. |
| Seine fanfare | P0 | draft | Draft exists at `assets/processed/enemies/river-quais-fanfare-signal-social-obstacles-32x48-sheet.png`; refine fanfare musicians, cyclist-lane pressure, crates, mooring-rope blockers, and boat-horn timing hazards. |
| Terrasses | P0 | draft | Draft exists at `assets/processed/enemies/street-terrasses-table-republic-social-obstacles-32x48-sheet.png`; refine servers, inspectors, table dogs, chair lanes, tray blockers, and crumb-enforcement patrol reads. |
| Stalingrad | P0 | draft | Draft exists at `assets/processed/enemies/stalingrad-crumb-constitution-social-obstacles-32x48-sheet.png`; refine commuters, station regulars, confused tourists, crackheads, cleaner-spray hazards, and broken-machine debate crowd shapes. |
| RATP checkpoint | P0 | draft | Draft exists at `assets/processed/enemies/ratp-controller-checkpoint-social-obstacles-32x48-sheet.png`; refine controllers, ticket-check lines, validator queues, inspection cones, clipboard, and patrol line-of-sight reads. |
| Republique strike | P0 | draft | Draft exists at `assets/processed/enemies/republique-president-strike-social-obstacles-32x48-sheet.png`; refine marchers, strike steward, barrier silhouettes, scooter blockers, crowd rhythm, and snack-stand obstacles. |

### Puzzle And Quest Objects

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | draft | Draft exists at `assets/processed/puzzles/bois-de-vincennes-free-party-quest-objects-64x64-sheet.png`; refine `bass_crumb_map`, tug-able cables, speaker states, flour markings, crates, batteries, and skull-sticker grate. |
| Catacombes | P0 | draft | Draft exists at `assets/processed/puzzles/catacombes-bass-below-quest-objects-64x64-sheet.png`; refine `bone_permit_fragment`, candle states, skull-plaque shadow clue, signboards, gates, and chalk/bone markers. |
| Le Marais cafe/gallery | P0 | draft | Draft exists at `assets/processed/puzzles/cafe-marais-gallery-gaze-quest-objects-64x64-sheet.png`; refine `red_invitation_ribbon`, espresso moustache, plinth states, invitation gate, espresso reveal, and crowd markers. |
| Seine fanfare | P0 | draft | Draft exists at `assets/processed/puzzles/river-quais-fanfare-signal-quest-objects-64x64-sheet.png`; refine score fragments, book crates, mooring-rope page, instrument cases, drummer clue, and cue targets. |
| Terrasses | P0 | draft | Draft exists at `assets/processed/puzzles/street-terrasses-table-republic-quest-objects-64x64-sheet.png`; refine stamped score, chalkboards, umbrella cover, table-number stands, trays, crumb toss, and strike handoff. |
| Stalingrad | P0 | draft | Draft exists at `assets/processed/puzzles/stalingrad-crumb-constitution-quest-objects-64x64-sheet.png`; refine route scraps, broken screens, debate marker, dropped controller mark, station-map update, and corridor unlock. |
| RATP checkpoint | P0 | draft | Draft exists at `assets/processed/puzzles/ratp-controller-checkpoint-quest-objects-64x64-sheet.png`; refine `metro_decoy_ticket`, validator buttons, bottle-cap tickets, route tags, clipboard, and checkpoint cones. |
| Republique strike | P0 | draft | Draft exists at `assets/processed/puzzles/republique-president-strike-quest-objects-64x64-sheet.png`; refine route tags, signal cart, banner ropes, placards, chant props, union balloons, and civic route marker. |

### Environment And Zone Pieces

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | draft | Draft tiles, props, blockers, far background, mid background, and foreground layer exist with `bois-de-vincennes-free-party-*` filenames; refine nature/night tiles, cable runs, speaker stacks, lights, and foreground gaps. |
| Catacombes | P0 | draft | Draft tiles, props, blockers, far background, mid background, and foreground layer exist with `catacombes-bass-below-*` filenames; refine damp stone, ossuary layers, lantern pools, gates, hazards, and exits. |
| Le Marais cafe/gallery | P0 | draft | Draft tiles, props, blockers, far background, mid background, and foreground layer exist with `cafe-marais-gallery-gaze-*` filenames; refine cafe tiles, gallery layers, awnings, counters, chairs, plinths, and entrance frame. |
| Seine fanfare | P0 | draft | Draft tiles, props, blockers, far background, mid background, and foreground layer exist with `river-quais-fanfare-signal-*` filenames; refine quay stone, parapets, river layers, crates, benches, boat background, and lane markings. |
| Terrasses | P0 | draft | Draft tiles, props, blockers, far background, mid background, and foreground layer exist with `street-terrasses-table-republic-*` filenames; refine street tiles, chalkboards, heaters, scooters, chair lanes, awnings, and server paths. |
| Stalingrad | P0 | draft | Draft tiles, props, blockers, far background, mid background, and foreground layer exist with `stalingrad-crumb-constitution-*` filenames; refine station floor/walls, machines, screens, platform edge, benches, railings, spray zones, and corridor. |
| RATP checkpoint | P0 | draft | Draft tiles, props, blockers, far background, mid background, and foreground layer exist with `ratp-controller-checkpoint-*` filenames; refine corridor tiles, validators, gates, queue lanes, cones, poster layers, and patrol-safe gaps. |
| Republique strike | P0 | draft | Draft tiles, props, blockers, far background, mid background, and foreground layer exist with `republique-president-strike-*` filenames; refine plaza tiles, civic framing, crowd bands, barriers, smoke/media lights, banner foregrounds, and opened route. |

### VFX And Animation Feedback

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P1 | draft | Draft exists at `assets/processed/vfx/bois-de-vincennes-free-party-quest-vfx-32x32-sheet.png`; refine bass-pulse rings, flour reveal, cable tug snap, speaker wobble, and night-route pulse. |
| Catacombes | P1 | draft | Draft exists at `assets/processed/vfx/catacombes-bass-below-quest-vfx-32x32-sheet.png`; refine echo pulses, candle shadow arrow, signboard feedback, dust puffs, and pickup sparkle. |
| Le Marais cafe/gallery | P1 | draft | Draft exists at `assets/processed/vfx/cafe-marais-gallery-gaze-quest-vfx-32x32-sheet.png`; refine espresso/ribbon reveal, plinth sparkle, camera flash, and social-stealth cues. |
| Seine fanfare | P1 | draft | Draft exists at `assets/processed/vfx/river-quais-fanfare-signal-quest-vfx-32x32-sheet.png`; refine horn timing, page flutter, musician cue pulse, melody burst, and crowd ripple. |
| Terrasses | P1 | draft | Draft exists at `assets/processed/vfx/street-terrasses-table-republic-quest-vfx-32x32-sheet.png`; refine chalkboard feedback, umbrella snap, table-number pop, crumb toss, and protest feedback. |
| Stalingrad | P1 | draft | Draft exists at `assets/processed/vfx/stalingrad-crumb-constitution-quest-vfx-32x32-sheet.png`; refine ticket-stamp flash, spray hazard edge, map pulse, route-scrap pickup, and corridor reveal. |
| RATP checkpoint | P1 | draft | Draft exists at `assets/processed/vfx/ratp-controller-checkpoint-quest-vfx-32x32-sheet.png`; refine validator blink, ticket swap, sight-cone hint, route-tag pickup, and patrol thinning. |
| Republique strike | P1 | draft | Draft exists at `assets/processed/vfx/republique-president-strike-quest-vfx-32x32-sheet.png`; refine chant waves, banner-rope redirect, crowd-opening lane, signal cart activation, and civic-route burst. |

### UI, Quest Markers, And Map Icons

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | draft | Draft exists at `assets/processed/ui/bois-de-vincennes-free-party-quest-icons-32x32-sheet.png`; refine map tag, marker, `bass_crumb_map` icon, music badge, and route unlock indicator. |
| Catacombes | P0 | draft | Draft exists at `assets/processed/ui/catacombes-bass-below-quest-icons-32x32-sheet.png`; refine map tag, marker, `bone_permit_fragment` icon, echo badge, and underground-route indicator. |
| Le Marais cafe/gallery | P0 | draft | Draft exists at `assets/processed/ui/cafe-marais-gallery-gaze-quest-icons-32x32-sheet.png`; refine map tag, marker, `red_invitation_ribbon` icon, disguise token, and gallery badge. |
| Seine fanfare | P0 | draft | Draft exists at `assets/processed/ui/river-quais-fanfare-signal-quest-icons-32x32-sheet.png`; refine map tag, marker, fanfare score icon, musician cue badge, and river unlock indicator. |
| Terrasses | P0 | draft | Draft exists at `assets/processed/ui/street-terrasses-table-republic-quest-icons-32x32-sheet.png`; refine map tag, marker, stamped-score icon, table-number badge, crumb-law token, and route indicator. |
| Stalingrad | P0 | draft | Draft exists at `assets/processed/ui/stalingrad-crumb-constitution-quest-icons-32x32-sheet.png`; refine map tag, marker, route-scrap icon, broken-sign badge, controller-mark icon, and corridor indicator. |
| RATP checkpoint | P0 | draft | Draft exists at `assets/processed/ui/ratp-controller-checkpoint-quest-icons-32x32-sheet.png`; refine map tag, marker, `metro_decoy_ticket` icon, route-tag counter, checkpoint token, and patrol indicator. |
| Republique strike | P0 | draft | Draft exists at `assets/processed/ui/republique-president-strike-quest-icons-32x32-sheet.png`; refine map tag, marker, route-tags icon, chant badge, signal-cart marker, and civic-route indicator. |

## Approval, Wiring, And Smoke Gates

| Item | Priority | Status | Notes |
| --- | --- | --- | --- |
| Current player asset polish and owner review | P0 | draft | Generated player idle, run, and sword-attack processed files are hashed but retired from project approval and runtime wiring by P6.12; keep them archived until an imported or owner-approved external player pack replaces the procedural renderer. |
| Quest-bible processed asset creation by family | P0 | draft | First-pass family coverage sheets and P6.23 separated per-setting draft packs exist for props, tiles, backgrounds, foregrounds, blockers, social obstacles, quest objects, VFX, and UI markers; owner review, atlas generation, approval, and runtime wiring remain pending. |
| Visual-theme manifest wiring for approved assets | P0 | approved | Default visual theme uses the procedural player renderer and loads only imported external or existing-project approved raster assets; generated family sheets remain unwired. |
| Browser asset smoke check | P1 | approved | `tests/e2e/player-visual-asset.spec.ts` checks the procedural player fallback plus imported external runtime assets at desktop and mobile-like viewports. |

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
P6.22 player pose drafts and P6.23 quest/environment packs were removed from
the asset tree: their processed PNGs, raw generated source records, and
manifest entries were removed. One recovered generated player sheet,
`polished-player-adventurer`, is now owner-approved for this non-commercial
project and wired as the main player sprite and game icon. Selected
project-approved external assets are wired as decorative-only world overlays.

Use `docs/EXTERNAL_ASSET_WANTED_LIST.md` as the source list for external art
that still needs to be found or commissioned.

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
| Idle | P0 | approved | 256 x 256 px | Uses `player-polished-pigeon-idle-256x256`, cropped from owner-approved generated source `polished-player-adventurer`. Project use only; not commercial-approved. |
| Run/hop | P0 | approved | 5 frames, 256 x 256 px each | Uses `player-polished-pigeon-run-256x256-sheet`, cropped from owner-approved generated source `polished-player-adventurer`. Project use only; not commercial-approved. |
| Interact/peck | P0 | missing | 4 frames, 48 x 64 px each | Needed for crumbs, switches, route tags, and clue taps. |
| Carry | P0 | missing | 6 frames, 48 x 64 px each | Needed for quest items such as score pages, route scraps, ribbons, and tickets. |
| Success | P1 | missing | 4 frames, 48 x 64 px each | Compact reward feedback without covering prompts. |
| Hurt/fail | P1 | missing | 4 frames, 48 x 64 px each | Short readable flinch for hazards and failed puzzle attempts. |
| Death/faint | P1 | missing | 5 frames, 48 x 64 px each | Non-graphic failure pose suitable for the game’s comic tone. |
| Optional attack | P2 | draft | 5 frames, 384 x 288 px each | `player-polished-pigeon-sword-384x288-sheet` is retained from the approved source for review, but combat is not wired. |
| Optional dash or roll | P2 | missing | 32 x 48 px or 48 x 64 px | Reserved until movement/combat design explicitly needs it; do not generate or wire by default. |

## Simple Enemies

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Slime/chaser enemy idle | P0 | missing | 32 x 32 px | Removed generated draft; source an external readable pressure-source sprite only if combat/avoidance needs it. |
| Slime/chaser enemy move | P0 | missing | 32 x 32 px | Needs stable pivot and distinct movement silhouette. |
| Slime/chaser enemy windup | P0 | missing | 32 x 32 px | Needs behavior-specific anticipation frame. |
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
| Quest social-obstacle coverage | P0 | missing | 32 x 48 or 48 x 64 px sprites | Removed generated coverage sheet; source external NPC/social obstacle sprites per setting. |

## Combat VFX

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Sword slash arc | P2 | missing | 64 x 64 px sheet | Removed generated draft; defer until combat is accepted or a non-combat swat/peck effect needs it. |
| Hit spark | P2 | missing | 32 x 32 px sheet | Removed generated draft; source only when combat or obstacle feedback needs it. |
| Damage flash | P1 | missing | metadata or 32 x 32 px tokens | Reduced-motion friendly; avoid full-screen flashing. |
| Enemy death puff | P1 | missing | 32 x 32 px sheet | Pair with simple enemy death states. |
| Small pickup sparkle | P1 | missing | 32 x 32 px sheet | Short reward feedback that does not cover prompts. |
| Quest feedback coverage | P1 | missing | 32 x 32 px sheets | Removed generated coverage sheet; source external effect loops per quest where needed. |

## Puzzle Objects

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Pressure plate | P0 | missing | 32 x 32 px | Removed generated draft; source external puzzle art when a pressure-plate puzzle is accepted. |
| Pushable block | P0 | missing | 32 x 32 px | Removed generated draft; source external block art with clear collision footprint. |
| Lever | P0 | missing | 32 x 32 px | Needs on/off states. |
| Locked door | P0 | missing | 64 x 64 px | Removed generated draft; source external door/gate states. |
| Key | P0 | missing | 16 x 16 px | Removed generated draft; source external or owner-made inventory icon. |
| Crystal switch | P1 | missing | 32 x 32 px | Needs inactive, active, and completed states. |
| Bridge/platform | P1 | missing | 64 x 64 px or tile piece set | Collision authored separately from pixels. |
| Treasure chest | P1 | missing | 32 x 32 px or 64 x 64 px | Closed/open states and pickup sparkle hook. |
| Quest landmark prop coverage | P0 | missing | 32/64 px props | Removed generated coverage sheet; source separated external props per quest-bible setting. |

## Environment

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Forest tileset | P1 | approved | 32 x 32 px tiles | KipperFalcon forest set is imported and already used for Bois decorative overlays; still source more only if a future layout needs missing path/blocker pieces. |
| Ruins tileset | P1 | missing | 32 x 32 px tiles | Supports mysterious, slightly magical exploration. |
| Village props | P0 | missing | 16 x 16, 32 x 32, or 64 x 64 px | Reusable crates, barrels, signs, tables, chairs, and crumbs. |
| Cave props | P1 | missing | 16 x 16, 32 x 32, or 64 x 64 px | Rocks, lanterns, roots, markers, and blockers. |
| Doors and gates | P0 | missing | 64 x 64 px | Need open/closed/blocked states from external packs. |
| Foreground plants | P1 | missing | 32 x 32 px or 64 x 64 px | Must not hide gameplay-critical objects. |
| Background layers | P1 | missing | viewport-width layers | Far and mid backgrounds for 2.5D zones; lazy-load by biome. |
| Paris biome tileset coverage | P0 | missing | 32 x 32 px tiles | Removed generated coverage sheet; source Paris street, metro, quay, and plaza tiles from external packs. |
| Quest background layers | P0 | missing | 960 x 270 px or larger layers | Removed generated coverage strip; source far, mid, and foreground layers from external packs or owner-made layered art. |

## UI

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Hearts | P0 | missing | 16 x 16 px | Removed generated draft; source external or owner-made UI icon. |
| Coins | P0 | missing | 16 x 16 px | Removed generated draft; source external or owner-made UI icon. |
| Keys | P0 | missing | 16 x 16 px | Removed generated draft; source external or owner-made UI icon. |
| Potion | P1 | missing | 16 x 16 px or 32 x 32 px | Keep silhouette distinct from key/coin. |
| Sword icon | P0 | missing | 16 x 16 px or 32 x 32 px | Must match attack button and combat HUD language. |
| Attack button | P0 | missing | 32 x 32 px | Touch-control readable; no text baked into icon. |
| Interact button | P0 | missing | 32 x 32 px | Distinct from attack; works over busy backgrounds. |
| Inventory slot | P1 | missing | 32 x 32 px or 64 x 64 px | Default, focused, active, disabled, and new-item states. |
| Quest marker | P0 | missing | 32 x 32 px | Available, active, complete, and blocked variants. |
| Quest marker coverage | P0 | missing | 32 x 32 px | Removed generated coverage sheet; source external active, complete, blocked, and map marker variants. |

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
| Bois de Vincennes free party | P0 | missing | Source external dancers, dogs/animals, speaker-stack blockers, cable hazards, and battery-crate rhythm sprites. |
| Catacombes | P0 | missing | Source external municipal workers, warning-sign hazards, gravel-noise blockers, and ossuary route pressure shapes. |
| Le Marais cafe/gallery | P0 | missing | Source external fashionistas, gallery assistant, cafe staff, critic crowd, and off-brand entrance blockers without protected logos. |
| Seine fanfare | P0 | missing | Source external fanfare musicians, cyclist-lane pressure, crates, mooring-rope blockers, and boat-horn timing hazards. |
| Terrasses | P0 | missing | Source external servers, inspectors, table dogs, chair lanes, tray blockers, and crumb-enforcement patrol reads. |
| Stalingrad | P0 | missing | Source external commuters, station regulars, confused tourists, crackheads, cleaner-spray hazards, and broken-machine debate crowd shapes. |
| RATP checkpoint | P0 | missing | Source external controllers, ticket-check lines, validator queues, inspection cones, clipboard, and patrol line-of-sight reads. |
| Republique strike | P0 | missing | Source external marchers, strike steward, barrier silhouettes, scooter blockers, crowd rhythm, and snack-stand obstacles. |

### Puzzle And Quest Objects

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | missing | Source external `bass_crumb_map`, tug-able cables, speaker states, flour markings, crates, batteries, and skull-sticker grate. |
| Catacombes | P0 | missing | Source external `bone_permit_fragment`, candle states, skull-plaque shadow clue, signboards, gates, and chalk/bone markers. |
| Le Marais cafe/gallery | P0 | missing | Source external `red_invitation_ribbon`, espresso moustache, plinth states, invitation gate, espresso reveal, and crowd markers. |
| Seine fanfare | P0 | missing | Source external score fragments, book crates, mooring-rope page, instrument cases, drummer clue, and cue targets. |
| Terrasses | P0 | missing | Source external stamped score, chalkboards, umbrella cover, table-number stands, trays, crumb toss, and strike handoff. |
| Stalingrad | P0 | missing | Source external route scraps, broken screens, debate marker, dropped controller mark, station-map update, and corridor unlock. |
| RATP checkpoint | P0 | missing | Source external `metro_decoy_ticket`, validator buttons, bottle-cap tickets, route tags, clipboard, and checkpoint cones. |
| Republique strike | P0 | missing | Source external route tags, signal cart, banner ropes, placards, chant props, union balloons, and civic route marker. |

### Environment And Zone Pieces

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | missing | Source external nature/night tiles, cable runs, speaker stacks, light strings, far/mid backgrounds, and foreground gaps. |
| Catacombes | P0 | missing | Source external damp stone, ossuary layers, lantern pools, gates, hazards, exits, and parallax backgrounds. |
| Le Marais cafe/gallery | P0 | missing | Source external cafe tiles, gallery layers, awnings, counters, chairs, plinths, entrance frame, and parallax backgrounds. |
| Seine fanfare | P0 | missing | Source external quay stone, parapets, river layers, crates, benches, boat background, lane markings, and foreground pieces. |
| Terrasses | P0 | missing | Source external street tiles, chalkboards, heaters, scooters, chair lanes, awnings, server paths, and background layers. |
| Stalingrad | P0 | missing | Source external station floor/walls, machines, screens, platform edge, benches, railings, spray zones, corridor, and background layers. |
| RATP checkpoint | P0 | missing | Source external corridor tiles, validators, gates, queue lanes, cones, poster layers, patrol-safe gaps, and background layers. |
| Republique strike | P0 | missing | Source external plaza tiles, civic framing, crowd bands, barriers, smoke/media lights, banner foregrounds, and opened route. |

### VFX And Animation Feedback

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P1 | missing | Source external bass-pulse rings, flour reveal, cable tug snap, speaker wobble, and night-route pulse. |
| Catacombes | P1 | missing | Source external echo pulses, candle shadow arrow, signboard feedback, dust puffs, and pickup sparkle. |
| Le Marais cafe/gallery | P1 | missing | Source external espresso/ribbon reveal, plinth sparkle, camera flash, and social-stealth cues. |
| Seine fanfare | P1 | missing | Source external horn timing, page flutter, musician cue pulse, melody burst, and crowd ripple. |
| Terrasses | P1 | missing | Source external chalkboard feedback, umbrella snap, table-number pop, crumb toss, and protest feedback. |
| Stalingrad | P1 | missing | Source external ticket-stamp flash, spray hazard edge, map pulse, route-scrap pickup, and corridor reveal. |
| RATP checkpoint | P1 | missing | Source external validator blink, ticket swap, sight-cone hint, route-tag pickup, and patrol thinning. |
| Republique strike | P1 | missing | Source external chant waves, banner-rope redirect, crowd-opening lane, signal cart activation, and civic-route burst. |

### UI, Quest Markers, And Map Icons

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | missing | Source external map tag, marker, `bass_crumb_map` icon, music badge, and route unlock indicator. |
| Catacombes | P0 | missing | Source external map tag, marker, `bone_permit_fragment` icon, echo badge, and underground-route indicator. |
| Le Marais cafe/gallery | P0 | missing | Source external map tag, marker, `red_invitation_ribbon` icon, disguise token, and gallery badge. |
| Seine fanfare | P0 | missing | Source external map tag, marker, fanfare score icon, musician cue badge, and river unlock indicator. |
| Terrasses | P0 | missing | Source external map tag, marker, stamped-score icon, table-number badge, crumb-law token, and route indicator. |
| Stalingrad | P0 | missing | Source external map tag, marker, route-scrap icon, broken-sign badge, controller-mark icon, and corridor indicator. |
| RATP checkpoint | P0 | missing | Source external map tag, marker, `metro_decoy_ticket` icon, route-tag counter, checkpoint token, and patrol indicator. |
| Republique strike | P0 | missing | Source external map tag, marker, route-tags icon, chant badge, signal-cart marker, and civic-route indicator. |

## Approval, Wiring, And Smoke Gates

| Item | Priority | Status | Notes |
| --- | --- | --- | --- |
| Current player replacement | P0 | approved | Owner-approved generated player idle/run sprites replace the procedural renderer for the non-commercial project; source external/commercial-ready replacements before any commercial release. |
| Quest-bible external asset sourcing | P0 | missing | Generated processed family sheets and P6.23 per-setting packs were removed; use `docs/EXTERNAL_ASSET_WANTED_LIST.md` to source external replacements for backgrounds, props, blockers, social obstacles, quest objects, VFX, and UI markers. |
| Visual-theme manifest wiring for approved assets | P0 | approved | Default visual theme loads project-approved player sprites at startup and keeps procedural player fallback available if they fail to load. |
| Browser asset smoke check | P1 | approved | `tests/e2e/player-visual-asset.spec.ts` checks the sprite player renderer plus imported runtime assets at desktop and mobile-like viewports. |

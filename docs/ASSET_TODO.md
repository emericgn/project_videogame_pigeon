# Asset TODO

Prioritized vertical-slice backlog for beautiful, mobile-readable pixel art.
Statuses used in this backlog are `missing`, `draft`, or `approved`. No item
may move to `approved` until its processed file exists, provenance is recorded
in `assets/licenses/asset_manifest.json`, required attribution is recorded, and
`approved_for_commercial_use` is `true`.

Current implementation status: the polished player idle, run, and sword-attack
assets are generated-original processed PNGs with
`approved_for_commercial_use: true`; idle, run, and sword attack are registered
in the default visual theme, while idle/run are displayed by the current
movement runtime and covered by a browser smoke check. Starter slime, VFX, UI,
and puzzle PNGs remain `draft` with `approved_for_commercial_use: false`.
First-pass quest-bible family coverage sheets exist for props, tiles,
backgrounds, social obstacles, VFX, and UI markers, but those sheets are
draft-only and not wired into gameplay.

## Player

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Idle | P0 | approved | 32 x 48 px | Polished generated-original asset exists at `assets/processed/characters/player-idle-32x48.png`; wired into the default visual theme. |
| Run | P0 | approved | 6 frames, 32 x 48 px each | Polished generated-original sheet exists at `assets/processed/characters/player-run-32x48-sheet.png`; wired into the default visual theme for movement. |
| Attack | P0 | approved | 4 frames, 64 x 64 px each | Polished generated-original sheet exists at `assets/processed/characters/player-attack-sword-64x64-sheet.png`; approved in manifest but not yet wired to combat runtime. |
| Hurt | P1 | missing | 32 x 48 px or 48 x 64 px | Short readable flinch; avoid visual clutter over UI. |
| Death | P1 | missing | 32 x 48 px or 48 x 64 px | Non-graphic failure pose suitable for the game’s comic tone. |
| Interact | P0 | missing | 32 x 48 px or 48 x 64 px | Peck, inspect, carry, and activate poses for quest and puzzle objects. |
| Optional dash or roll | P2 | missing | 32 x 48 px or 48 x 64 px | Only add once movement/combat design needs it. |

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
| Bois de Vincennes free party | P0 | missing | Create dancers, dogs, speaker-stack blockers, cable hazards, and battery-crate obstacles with readable movement rhythms. |
| Catacombes | P0 | missing | Create municipal workers, rearranged warning-sign hazards, gravel-noise blockers, and ossuary route pressure shapes. |
| Le Marais cafe/gallery | P0 | missing | Create fashionistas, gallery assistant, cafe staff, critic crowd, and "off-brand" entrance blockers without protected logos. |
| Seine fanfare | P0 | missing | Create fanfare musicians, cyclist-lane pressure, bouquiniste crates, mooring-rope blockers, and boat-horn timing hazards. |
| Terrasses | P0 | missing | Create servers, inspectors, table dogs, moving chair lanes, tray blockers, and crumb-enforcement patrol reads. |
| Stalingrad | P0 | missing | Create commuters, station regulars, confused tourists, crackheads, cleaner-spray hazards, and broken-machine debate crowd shapes. |
| RATP checkpoint | P0 | missing | Create RATP controllers, ticket-check lines, validator queues, inspection cones, confiscation clipboard, and patrol line-of-sight reads. |
| Republique strike | P0 | missing | Create marchers, strike steward, police-barrier silhouettes, scooter blockers, union-balloon crowd rhythm, and snack-stand obstacle shapes. |

### Puzzle And Quest Objects

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | missing | Create `bass_crumb_map`, tug-able cables, speaker direction states, flour breadcrumb markings, crates, batteries, and skull-sticker grate. |
| Catacombes | P0 | missing | Create `bone_permit_fragment`, candle states, skull-plaque shadow clue, rotatable signboards, gated passages, and chalk/bone markers. |
| Le Marais cafe/gallery | P0 | missing | Create `red_invitation_ribbon`, espresso moustache, plinth states, invitation gate, spilled espresso reveal, and gallery photo crowd markers. |
| Seine fanfare | P0 | missing | Create soggy fanfare score fragments, book crates, mooring-rope page, instrument cases, drummer crate clue, and musician cue targets. |
| Terrasses | P0 | missing | Create stamped score, rotatable chalkboards, umbrella-cover states, table-number stands, tray blockers, lawful crumb toss, and strike-steward handoff. |
| Stalingrad | P0 | missing | Create route scraps, broken ticket-machine screens, hors-service debate marker, dropped controller mark, station-map update, and hidden-corridor unlock. |
| RATP checkpoint | P0 | missing | Create `metro_decoy_ticket`, validator buttons, bottle-cap tickets, route-tag collectibles, confiscation clipboard, and checkpoint cones. |
| Republique strike | P0 | missing | Create recovered route tags, strike signal cart, banner ropes, placards, drum/chant cue props, union balloons, and civic route unlock marker. |

### Environment And Zone Pieces

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | missing | Create nature/night tiles, lake-edge layers, service-path blockers, tree bases, cable runs, speaker stacks, party lights, and foreground foliage gaps. |
| Catacombes | P0 | missing | Create damp-stone floor/wall tiles, ossuary backgrounds, lantern pools, narrow route framing, gated passages, hazards, and readable exits. |
| Le Marais cafe/gallery | P0 | missing | Create cafe terrasse tiles, gallery facade/interior layers, awnings, zinc counter details, chair clusters, plinth area, and foreground entrance frame. |
| Seine fanfare | P0 | missing | Create quay stone, parapets, river-edge layers, bouquiniste boxes, benches, moored-boat background, bridge shadow, and cyclist-lane markings. |
| Terrasses | P0 | missing | Create restaurant street tiles, chalkboard/menu props, heater blockers, scooter edges, chair-lane grids, awning foregrounds, and server path lanes. |
| Stalingrad | P0 | missing | Create metro station floor/wall tiles, ticket-machine area, broken screens, platform-edge language, benches, railings, cleaner-spray zones, and hidden corridor. |
| RATP checkpoint | P0 | missing | Create controller corridor tiles, validator bank, ticket-gate forms, queue lanes, inspection-cone blockers, poster layers, and patrol-safe gaps. |
| Republique strike | P0 | missing | Create plaza/boulevard tiles, monument-free civic framing, crowd bands, barrier shapes, smoke/media-light layers, banner foregrounds, and opened-route path. |

### VFX And Animation Feedback

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P1 | missing | Create bass-pulse rings, flour-mark reveal, cable tug snap, speaker wobble, and night-route pulse effects. |
| Catacombes | P1 | missing | Create echo-match pulses, candle-light shadow arrow, signboard rotate feedback, dust puffs, and permit-fragment pickup sparkle. |
| Le Marais cafe/gallery | P1 | missing | Create espresso/ribbon ink reveal, plinth acceptance sparkle, camera-flash crowd feedback, and social-stealth success/fail cues. |
| Seine fanfare | P1 | missing | Create horn-timing wave, page-loosen flutter, musician cue pulse, melody-complete burst, and crowd-signal ripple. |
| Terrasses | P1 | missing | Create chalkboard rotate feedback, umbrella-open snap, table-number swap pop, lawful crumb toss, and terrace-joins-protest feedback. |
| Stalingrad | P1 | missing | Create ticket-stamp flash, cleaner-spray hazard edge, map-update pulse, route-scrap pickup, and hidden-corridor reveal. |
| RATP checkpoint | P1 | missing | Create validator blink, decoy-ticket swap, controller sight-cone hint, route-tag pickup, and patrol-thinning feedback. |
| Republique strike | P1 | missing | Create chant rhythm waves, banner-rope redirect, crowd-opening lane effect, signal-cart activation, and civic-route unlock burst. |

### UI, Quest Markers, And Map Icons

| Setting | Priority | Status | Subtask |
| --- | --- | --- | --- |
| Bois de Vincennes free party | P0 | missing | Create map tag, quest marker, `bass_crumb_map` inventory icon, music-cue badge, and night-route unlock indicator. |
| Catacombes | P0 | missing | Create map tag, quest marker, `bone_permit_fragment` icon, echo clue badge, and underground-route unlock indicator. |
| Le Marais cafe/gallery | P0 | missing | Create map tag, quest marker, `red_invitation_ribbon` icon, disguise-state prompt token, and gallery acceptance badge. |
| Seine fanfare | P0 | missing | Create map tag, quest marker, fanfare score icon, musician-order cue badge, and river-signal unlock indicator. |
| Terrasses | P0 | missing | Create map tag, quest marker, stamped-score icon, table-number state badge, crumb-law feedback token, and street-route unlock indicator. |
| Stalingrad | P0 | missing | Create map tag, quest marker, route-scrap icon, broken-sign clue badge, controller-mark icon, and hidden-corridor unlock indicator. |
| RATP checkpoint | P0 | missing | Create map tag, quest marker, `metro_decoy_ticket` icon, route-tag counter, checkpoint prompt token, and patrol-thinning indicator. |
| Republique strike | P0 | missing | Create map tag, quest marker, recovered-route-tags icon, chant-rhythm cue badge, signal-cart objective marker, and civic-route unlock indicator. |

## Approval, Wiring, And Smoke Gates

| Item | Priority | Status | Notes |
| --- | --- | --- | --- |
| Current player asset polish and owner review | P0 | approved | Idle, run, and sword-attack processed files are generated-original, hashed, and manifest-approved; remaining player poses are still missing. |
| Quest-bible processed asset creation by family | P0 | draft | First-pass family coverage sheets exist for props, tiles, backgrounds, social obstacles, VFX, and UI markers; final separated per-setting assets are still missing. |
| Visual-theme manifest wiring for approved assets | P0 | approved | Default visual theme loads only approved processed player idle/run/attack sprites from `assets/processed`; draft family sheets remain unwired. |
| Browser asset smoke check | P1 | approved | `tests/e2e/player-visual-asset.spec.ts` checks the approved player sprite at desktop and mobile-like viewports. |

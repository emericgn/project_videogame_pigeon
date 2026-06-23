# P6 Quest Asset Reuse Plan

Status: Active
Date: 2026-06-23

This plan records the owner visual review and one reuse subtask per quest. It
does not wire assets into gameplay. Runtime wiring still waits for atlas
grouping, visual-theme updates, and browser smoke coverage.

Review inputs: the coordinator performed the owner visual review directly, with
one read-only subagent scan for each quest to identify imported-asset reuse
candidates and missing bespoke art.

## Owner Visual Review

Fit now:

- KipperFalcon forest tiles, leaves, rocks, and trees fit
  `bois_de_vincennes_free_party` as the first playable forest base.
- KipperFalcon cave tiles, decorations, and minerals fit
  `catacombes_bass_below` as the first playable underground base.
- Interior isometric floor and wall atlases fit cafe, metro, and station
  blockouts after layout tests.
- Foozle trap sheets are clean, readable, and useful for environmental puzzle
  hazards, but should be used sparingly so light puzzles do not become trap
  rooms.

Conditional:

- CraftPix cyber icons are polished and useful for metro/checkpoint/route UI,
  but not for the main UI skin. Icon 19 must be reviewed carefully because it
  can read as medical/drug imagery in Stalingrad/RATP contexts.
- CraftPix undead and mineral icons can support Catacombes inventory or route
  markers, but should not replace all quest icons.
- Seth Boyles 32rogues animals, rogues, and items are useful crop sources for
  small animals, crowds, papers, route scraps, and props, but the fantasy tone
  needs exact-cell review before any crop is approved.
- CraftPix dust sheets can support hop, landing, and pickup feedback if they
  remain readable at mobile scale.

Hold for now:

- Critters remain project-approved because the owner has artist approval, but
  the author/source is unknown. They are appropriate only for personal
  non-commercial use. If the project later targets commercial release, the owner
  will obtain and record artist approval before these assets can be marked
  `approved_for_commercial_use`.
- CraftPix owlet monster sheets are polished but do not currently match the
  Paris pigeon tone. Keep them as optional enemy candidates only.
- Generated P6.22 and P6.23 assets remain fallback/reference material unless a
  future owner review explicitly promotes selected files.

## Quest Subtasks

### `bois_de_vincennes_free_party`

Reuse first: `bois-de-vincennes-forest-tileset-32x32`,
`bois-de-vincennes-forest-rocks-124x124-sheet`,
`bois-de-vincennes-forest-leaves-32x32-sheet`, and forest tree 1/2/3.
Conditionally review critters, 32rogues animals/rogues/items, and CraftPix dust
for dogs, crowd silhouettes, small props, and hop/cable feedback.

Generated fallback: all `bois-de-vincennes-free-party-*` generated quest pack
assets stay unwired.

Missing: speaker stacks, cables, battery crates, flour markings,
`bass_crumb_map`, skull-sticker grate, party lights, bass-pulse route VFX, and
free-party-specific quest icons.

### `catacombes_bass_below`

Reuse first: `catacombes-cave-tileset-32x32`,
`catacombes-cave-decorations-32x32-sheet`, and
`catacombes-cave-minerals-32x32-sheet`. Review CraftPix undead/mineral icons
for `bone_permit_fragment`, underground route markers, and pickup feedback.
Use Foozle hazards or CraftPix dust only for specific readable puzzle states.

Generated fallback: all `catacombes-bass-below-*` generated quest pack assets
stay unwired.

Missing: municipal workers, warning-sign hazards, candle states, rotatable
signboards, skull-plaque shadow arrow states, exact `bone_permit_fragment`
world art, and Catacombes parallax layers.

### `cafe_marais_gallery_gaze`

Reuse first: `interior-isometric-floor-atlas-96x96` and
`interior-isometric-walls-atlas-704x520` for cafe/gallery blockouts. Review
32rogues rogues for fashionistas, critic crowd, gallery assistant, and cafe
staff; review 32rogues items and CraftPix cyber icons for clue/stamp/list
candidates. CraftPix dust can support plinth or hop feedback.

Generated fallback: all `cafe-marais-gallery-gaze-*` generated quest pack
assets and player social-stealth pose drafts stay unwired.

Missing: cafe tables/chairs, gallery plinth, awnings, espresso cup, foam
moustache, red ribbon, gallery badge, bespoke cafe/gallery NPCs, and
cafe/gallery background layers.

### `river_quais_fanfare_signal`

Reuse first: `generic-isometric-jumpstart-tileset` for water-like blockout,
planks, stone, crates, and edge pieces. Review interior floor/walls for quay
paving and parapet massing. Review 32rogues items for score fragments or
paper-like pickups, 32rogues rogues/animals for ambient crowd/birds, and
CraftPix dust for page flutter or movement feedback.

Generated fallback: all `river-quais-fanfare-signal-*` generated quest pack
assets stay unwired.

Missing: fanfare instruments, musicians, sheet-music states, boat/river
backgrounds, bouquinistes, benches, cyclist-lane markings, Seine parallax, and
quest-specific UI markers.

### `street_terrasses_table_republic`

Reuse first: interior floor/walls for restaurant/cafe facades, doorway massing,
and terrace-edge blockouts. Use `generic-isometric-jumpstart-tileset` only for
neutral ground or crate blockouts. Review 32rogues items for tiny paper, bread,
crumb, bottle, key, token, score, or table marker crops; review 32rogues
animals for small table-dog candidates; review CraftPix dust for chair-lane hop
feedback.

Generated fallback: all `street-terrasses-table-republic-*` generated quest
pack assets stay unwired.

Missing: Paris exterior street pavement, cafe tables/chairs, chalkboards,
umbrellas, heaters, scooters, servers, inspectors, trays, table-number stands,
strike steward/diners, terrace backgrounds, terrace quest icons, and
terrace-specific player poses.

### `stalingrad_crumb_constitution`

Reuse first: interior floor/walls for station base blockout. Review CraftPix
cyber icons 01, 08, and 33 for route, machine, alert, controller mark, and
corridor unlock UI; review icon 19 carefully before use. Review 32rogues items
for route scrap, stamp, ticket, map, or small paper-object crops. Review
CraftPix dust for bench/railing hops or pickup feedback. Use 32rogues rogues
and Foozle toxic trap only after tone/readability review.

Generated fallback: all `stalingrad-crumb-constitution-*` generated quest pack
assets and relevant player pose drafts stay unwired.

Missing: station ticket machines, broken screens, benches, railings, platform
edge, corridor reveal art, dedicated route-scrap/controller-mark states, modern
metro crowd variants, cleaner-spray VFX, and low-light player poses.

### `ratp_controller_checkpoint`

Reuse first: interior floor/walls for metro corridor blockout. Review CraftPix
cyber icons 01, 08, 19, and 33 for checkpoint, route, terminal, alert,
decoy-ticket, and route-tag UI. Review 32rogues rogues for controllers and
commuters, and 32rogues items for clipboard, ticket, tag, and small carried
objects. CraftPix dust is optional for hop/pickup feedback.

Generated fallback: all `ratp-controller-checkpoint-*` generated quest pack
assets plus shared quest sheets and player pose drafts stay unwired.

Missing: RATP-specific validator, ticket gate, queue lane, cone, clipboard,
route-tag, bottle-cap-ticket props, controller/commuter line-of-sight
silhouettes, social-stealth player poses, and metro corridor parallax layers.
No protected RATP logos or baked text should be added.

### `republique_president_strike`

Reuse first: 32rogues rogues for marchers, strike steward, and humanoid social
obstacles after exact-cell review. Review 32rogues items for route tags,
placards, clipboards, snack-stand props, and signal-cart-adjacent objects.
Review CraftPix cyber icons for route/signal/checkpoint/alert/civic-route UI,
CraftPix dust for crowd parting and perch movement, and
`generic-isometric-jumpstart-tileset` only for neutral civic plaza blockout.

Generated fallback: all `republique-president-strike-*` generated quest pack
assets plus shared generated quest sheets and player pose drafts stay unwired.

Missing: civic plaza scene, banner ropes, police barriers, scooters, union
balloons, snack stand, signal cart, crowd bands, opened route, protest
backgrounds, and strike-specific player poses.

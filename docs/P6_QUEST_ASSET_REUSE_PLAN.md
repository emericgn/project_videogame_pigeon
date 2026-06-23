# P6 Quest Asset Reuse Plan

Status: Active
Date: 2026-06-23

This plan records the owner visual review and one reuse subtask per quest. It
does not wire assets into gameplay. Runtime wiring still waits for atlas
grouping, visual-theme updates, and browser smoke coverage.

Review inputs: the coordinator performed the owner visual review directly, with
two read-only subagent scans split across quest groups to identify imported
asset reuse candidates and missing bespoke art.

Implementation status:

- Exact cell/frame decisions are recorded in
  `assets/atlases/paris_paper_cutout/asset-selections.json`.
- Reviewed atlas groups are recorded in
  `assets/atlases/paris_paper_cutout/atlas-groups.json`.
- Runtime wiring currently preloads selected approved PNGs through the default
  visual theme and adds only non-collision decorative overlays. Broad
  procedural-art replacement and packed atlas PNG generation remain future work.
- P6.8.1 completed the first Bois forest runtime replacement pass from the
  `forest` atlas group, with review screenshots under
  `docs/review/p6-8-1-bois-forest/`.
- P6.10 imported the owner-approved CraftPix batch1 packs and wired a narrow
  decorative runtime slice through visual-theme data only: two Bois tree
  accents, Catacombes bone/crystal accents, a Marais plinth glow, and a
  Republique rubble accent. Roads, bridges, UI icons, glassblower interiors,
  cursed-land, and heavier undead assets remain imported candidates until
  exact crop, tone, or atlas review promotes them.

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

## Exact Selection Results

Promoted for runtime or future crop derivatives:

- `craftpix-cyberpunk-icon-01-32x32`, `craftpix-cyberpunk-icon-08-32x32`,
  and `craftpix-cyberpunk-icon-33-32x32` for metro, route, checkpoint, and
  corridor UI. `craftpix-cyberpunk-icon-19-32x32` is rejected for this pass
  because it reads too much like syringe/medical imagery for Stalingrad/RATP.
- `craftpix-undead-loot-icon-07-32x32`, `craftpix-mineral-icon-01-32x32`,
  and `craftpix-mineral-icon-10-32x32` for Catacombes clues/reward markers.
  Undead icons 01 and 40 stay on hold; undead icon 25 and mineral icon 36 are
  rejected for this pass.
- `craftpix-tiny-hero-walk-dust-sheet` frames 0-5 and
  `craftpix-tiny-hero-jump-dust-sheet` frames 0-2 for movement, landing,
  pickup, and light puzzle feedback. Jump dust frames 3-4 are too thin for
  mobile readability.
- Selected 32rogues cells are approved only as exact crop candidates, not as
  whole-sheet runtime art: animals for small dogs, a cat, rat, boar, seagull,
  duck, and swan; rogues for cafe staff, critic/shopkeeper, and ambient older
  pedestrians; items for route scraps, pages, tokens, bread, and bottles.

Held or rejected:

- Critters remain personal non-commercial project-approved only and are held
  until their source/author approval is recorded more specifically.
- CraftPix owlet monster sheets remain held because they do not yet have a
  Paris-pigeon quest role.
- Fantasy-heavy 32rogues cells, weapons, armor, potions, and medieval gear are
  rejected for this pass.

## Atlas Groups

P6.7 and P6.9 group selected approved assets into packed atlas groups:

- `forest`: KipperFalcon forest tiles, rocks, leaves, and trees.
- `catacombes`: KipperFalcon cave tiles, decorations, and minerals.
- `metro`: KipperFalcon interior floor and wall atlases.
- `ui`: promoted CraftPix cyber, undead, and mineral icons only.
- `vfx`: promoted CraftPix walk and jump dust frames only.
- `batch1-runtime-decor`: reviewed CraftPix decor/VFX runtime candidates.
- `batch1-path-candidates`: reviewed CraftPix road/path candidates.

P6.12 retires the earlier generated `player` atlas group from atlas eligibility.
The default visual theme now uses the existing procedural pigeon renderer until
an imported or owner-approved external player pack is selected.

## CraftPix Batch1 Review

Review inputs: three read-only subagents inspected the owner-provided CraftPix
batch1 archives in parallel. The road archive with suffix `(1)` is an exact
duplicate of the imported path-and-road archive, so only one road archive was
imported. Embedded license files point to the CraftPix file-license page, and
the manifest records project-owner non-commercial approval while keeping the
new batch blocked from future commercial release until rights are reverified.

Promoted for the current runtime slice:

- `craftpix-topdown-tree-plain-2` and `craftpix-topdown-tree-broken-4` as
  decorative-only Bois de Vincennes accents.
- `craftpix-undead-bones-6` and `craftpix-crystal-yellow-3` as small
  Catacombes clue/decor accents.
- `craftpix-glassblower-light-animation-sheet` frame 0 as a warm Marais
  gallery plinth glow.
- `craftpix-ruins-brown-gray-2` as a neutral Republique/Catacombes rubble
  accent.

Promoted as atlas or crop candidates, but not runtime-wired in this pass:

- `craftpix-path-road1-tileset`, `craftpix-path-road2-tileset`,
  `craftpix-path-road1-grass-tileset`, and
  `craftpix-path-ground-grass-tileset` for future Paris pavement, terrace
  lanes, quays, and park service paths. These sheets contain connected chunks,
  so future runtime use should crop exact pieces rather than treating every
  16x16 cell as a standalone readable prop.

Held:

- `craftpix-bridges-topdown-tileset` and
  `craftpix-bridges-water-animation-sheet` until exact bridge/water pieces and
  frame sizes are selected.
- `craftpix-fantasy-ui-icons-16x16-sheet` until exact UI cells are selected;
  fantasy weapons, armor, spells, skulls, and unrelated RPG icons should stay
  out of the Paris UI skin.
- `craftpix-glassblower-interior-objects-sheet`,
  `craftpix-glassblower-doors-windows-sheet`,
  `craftpix-glassblower-walls-interior-tileset`, and
  `craftpix-glassblower-forge-prop` until exact cafe/gallery crops are chosen.
  The forge and rustic exterior pieces are weak Paris fits.
- Large top-down tree variants, baked-shadow tree variants, black/white
  crystals, blue-gray ruin/statue pieces, undead skull piles, undead rocky
  ground, cursed-land rocks/ruins/water/ground, and all horror-heavy cursed
  plants or body-horror props until stricter tone review.

New atlas metadata:

- `batch1-runtime-decor` groups only the six promoted runtime IDs listed above.
- `batch1-path-candidates` groups the four reviewed path/road sheets as
  metadata-only candidates.

Runtime validation expectations:

- Debug/e2e state should show the six promoted runtime IDs as project-approved
  and not commercial-approved.
- Held batch assets such as `craftpix-fantasy-ui-icons-16x16-sheet`,
  `craftpix-bridges-topdown-tileset`, `craftpix-cursed-land-ground-tileset`,
  and `craftpix-undead-skull-pile` must remain absent from the default visual
  theme runtime sprites.

## Quest Subtasks

### `bois_de_vincennes_free_party`

Approved candidates: `bois-de-vincennes-forest-tileset-32x32`,
`bois-de-vincennes-forest-rocks-124x124-sheet`,
`bois-de-vincennes-forest-leaves-32x32-sheet`,
`bois-de-vincennes-forest-tree-1`, `bois-de-vincennes-forest-tree-2`, and
`bois-de-vincennes-forest-tree-3`. CraftPix batch1 adds
`craftpix-topdown-tree-plain-2` and `craftpix-topdown-tree-broken-4` as
decorative-only runtime accents, plus `craftpix-path-road1-grass-tileset` and
`craftpix-path-ground-grass-tileset` as future path/ground crop candidates.

Conditional or held candidates:

- `seth-boyles-32rogues-animal-puppy-32x32`,
  `seth-boyles-32rogues-animal-boar-32x32`,
  `seth-boyles-32rogues-animal-mallard-32x32`, and
  `seth-boyles-32rogues-animal-swan-32x32` can support future park animals or
  ambient obstacles after atlas metadata or direct visual-theme entries are
  added.
- `seth-boyles-32rogues-item-bread-32x32` is a future snack or crumb-source
  prop candidate.
- `craftpix-tiny-hero-walk-dust-sheet` frames 0-5 and
  `craftpix-tiny-hero-jump-dust-sheet` frames 0-2 stay conditional for hop,
  landing, pickup, or cable feedback; jump dust frames 3-4 remain rejected for
  mobile readability.
- `owner-approved-critter-boar-idle-sheet` stays held because its author/source
  approval is not specific enough for runtime selection; owner-approved wolf
  and stag critters stay out of this pass.

Generated fallback: all `bois-de-vincennes-free-party-*` generated quest pack
assets stay unwired.

Missing: speaker stacks, cables, battery crates, flour markings,
`bass_crumb_map`, skull-sticker grate, party lights, bass-pulse route VFX, and
free-party-specific quest icons.

Completed P6.8.1 runtime pass: a Bois forest decoration pass from the existing
`forest` atlas group, using the forest tileset, rocks, leaves, and trees as
visual-theme data only while preserving current procedural collision and
progression fallbacks. Desktop and mobile-like visual evidence is recorded in
`docs/review/p6-8-1-bois-forest/`.

Validation notes: the first-safe forest IDs are project-approved in the
manifest and already listed in `atlas-groups.json`. The 32rogues derivative
crops are project-approved manifest entries, but they are not atlas-grouped and
must stay deferred until a runtime pass adds direct theme entries or atlas
metadata.

### `catacombes_bass_below`

Approved candidates: `catacombes-cave-tileset-32x32`,
`catacombes-cave-decorations-32x32-sheet`, and
`catacombes-cave-minerals-32x32-sheet` for the cave base, plus
`craftpix-undead-loot-icon-07-32x32`, `craftpix-mineral-icon-01-32x32`, and
`craftpix-mineral-icon-10-32x32` for Catacombes clues or route markers.
CraftPix batch1 adds `craftpix-undead-bones-6` and
`craftpix-crystal-yellow-3` as decorative runtime accents, and holds
`craftpix-undead-skull-pile`, `craftpix-undead-ground-rocks-tileset`,
`craftpix-crystal-black-1`, `craftpix-crystal-white-1`,
`craftpix-ruins-brown-gray-2`, and cursed-land rocks/ruins/water as future
underground candidates pending stricter tone and crop review.

Conditional or held candidates:

- `foozle-fire-trap-level-1-sheet`, `foozle-lightning-trap-level-1-sheet`,
  `foozle-magic-trap-level-1-sheet`, `foozle-saw-trap-level-1-sheet`,
  `foozle-toxic-trap-level-1-sheet`, and
  `foozle-saw-trap-level-1-transition-sheet` remain conditional for explicit,
  readable puzzle-state feedback only.
- `craftpix-tiny-hero-walk-dust-sheet` frames 0-5 and
  `craftpix-tiny-hero-jump-dust-sheet` frames 0-2 stay conditional for pickup
  or light puzzle feedback.
- `craftpix-undead-loot-icon-01-32x32`,
  `craftpix-undead-loot-icon-40-32x32`, and `craftpix-mineral-icon-20-32x32`
  stay held; `craftpix-undead-loot-icon-25-32x32` and
  `craftpix-mineral-icon-36-32x32` remain rejected for this pass.

Generated fallback: all `catacombes-bass-below-*` generated quest pack assets
stay unwired.

Missing: municipal workers, warning-sign hazards, candle states, rotatable
signboards, skull-plaque shadow arrow states, exact `bone_permit_fragment`
world art, and Catacombes parallax layers.

First safe P6.8.1 runtime target: a Catacombes cave decoration pass from the
existing `catacombes` atlas group. Keep Foozle hazards, dust, and inventory UI
icons out until the runtime pass has explicit puzzle-state or UI usage.

Validation notes: the cave IDs and promoted Catacombes icons are
project-approved; cave IDs are already atlas-grouped, while Foozle hazards are
manifest-approved but not in an atlas group.

### `cafe_marais_gallery_gaze`

Approved candidates: `interior-isometric-floor-atlas-96x96`,
`interior-isometric-walls-atlas-704x520`,
`seth-boyles-32rogues-animal-cat-32x32`,
`seth-boyles-32rogues-rogue-baker-32x32`,
`seth-boyles-32rogues-rogue-scholar-32x32`,
`seth-boyles-32rogues-rogue-elderly-woman-32x32`, and
`seth-boyles-32rogues-item-book-32x32`. CraftPix batch1 adds
`craftpix-glassblower-light-animation-sheet` frame 0 as a decorative plinth
glow and holds glassblower interior objects, walls, doors/windows, forge, and
characters until exact cafe/gallery crops are selected.

Conditional or held candidates:

- `craftpix-tiny-hero-walk-dust-sheet` frames 0-5 and
  `craftpix-tiny-hero-jump-dust-sheet` frames 0-2 can support plinth, hop, or
  pickup feedback if it stays readable in the cafe/gallery palette.
- `craftpix-cyberpunk-icon-01-32x32`,
  `craftpix-cyberpunk-icon-08-32x32`, and
  `craftpix-cyberpunk-icon-33-32x32` stay conditional only for an explicit
  cafe clue UI; `craftpix-cyberpunk-icon-19-32x32` remains rejected.

Generated fallback: all `cafe-marais-gallery-gaze-*` generated quest pack
assets and player social-stealth pose drafts stay unwired.

Missing: cafe tables/chairs, gallery plinth, awnings, espresso cup, foam
moustache, red ribbon, gallery badge, bespoke cafe/gallery NPCs, and
cafe/gallery background layers plus social-stealth player poses.

First safe P6.8.1 runtime target: an interior floor/wall blockout replacement
using the existing `metro` atlas group. Defer the 32rogues NPC and prop crops
until a small crop atlas group or direct visual-theme entries are added.

Validation notes: interior IDs are project-approved and atlas-grouped. Listed
32rogues crops are project-approved only, not commercially approved, and not
atlas-grouped.

### `river_quais_fanfare_signal`

Approved candidates: `generic-isometric-jumpstart-tileset`,
`interior-isometric-floor-atlas-96x96`,
`interior-isometric-walls-atlas-704x520`,
`seth-boyles-32rogues-animal-seagull-32x32`,
`seth-boyles-32rogues-animal-mallard-32x32`,
`seth-boyles-32rogues-animal-swan-32x32`,
`seth-boyles-32rogues-item-scroll-2-32x32`,
`seth-boyles-32rogues-item-page-32x32`, and
`seth-boyles-32rogues-rogue-shopkeep-32x32`. CraftPix batch1 adds
`craftpix-path-road1-tileset` and `craftpix-bridges-topdown-tileset` as strong
future quay/crossing candidates, but both need exact crop/placement review
before runtime use.

Conditional or held candidates:

- `craftpix-tiny-hero-walk-dust-sheet` frames 0-5 and
  `craftpix-tiny-hero-jump-dust-sheet` frames 0-2 stay conditional for page
  flutter or movement feedback; jump dust frames 3-4 remain rejected.
- Non-selected 32rogues cells remain rejected for this pass.

Generated fallback: all `river-quais-fanfare-signal-*` generated quest pack
assets stay unwired.

Missing: fanfare instruments, musicians, sheet-music states, boat/river
backgrounds, bouquinistes, benches, cyclist-lane markings, Seine parallax, and
quest-specific UI markers.

First safe P6.8.1 runtime target: not first overall until
`generic-isometric-jumpstart-tileset` is added to atlas metadata or direct
theme entries. The safest immediate subset is a small interior-atlas
quay/parapet blockout; proper quay paving should wait for a `quais` or neutral
blockout atlas group.

Validation notes: all listed IDs exist and are project-approved. The generic
jumpstart tileset and 32rogues crops are not in `atlas-groups.json`.

### `street_terrasses_table_republic`

Approved candidates: `interior-isometric-floor-atlas-96x96`,
`interior-isometric-walls-atlas-704x520`,
`generic-isometric-jumpstart-tileset`,
`seth-boyles-32rogues-animal-cat-32x32`,
`seth-boyles-32rogues-animal-dog-32x32`,
`seth-boyles-32rogues-animal-puppy-32x32`,
`seth-boyles-32rogues-rogue-baker-32x32`,
`seth-boyles-32rogues-item-bread-32x32`,
`seth-boyles-32rogues-item-bottle-32x32`, and
`seth-boyles-32rogues-item-coin-32x32`. CraftPix batch1 adds
`craftpix-path-road2-tileset` as a future terrace-lane pavement candidate,
pending crop review.

Conditional or held candidates:

- `craftpix-tiny-hero-walk-dust-sheet` frames 0-5 and
  `craftpix-tiny-hero-jump-dust-sheet` frames 0-2 stay conditional for
  chair-lane hop feedback; jump dust frames 3-4 remain rejected.
- Generated `street-terrasses-table-republic-*` pack IDs remain unapproved
  fallback material only.

Generated fallback: all generated terrace quest pack assets stay unwired.

Missing: Paris exterior street pavement, cafe tables/chairs, chalkboards,
umbrellas, heaters, scooters, servers, inspectors, trays, table-number stands,
strike steward/diners, terrace backgrounds, terrace quest icons, and
terrace-specific player poses.

First safe P6.8.1 runtime target: defer as the recommended first pass because
the useful 32rogues marker crops are not atlas-grouped. A future small pass can
layer `seth-boyles-32rogues-item-coin-32x32` as a temporary non-collision table
marker on `prop_chalkboard_table_12`, preserving procedural chalkboard and
collision fallbacks.

Validation notes: interior IDs are atlas-grouped;
`generic-isometric-jumpstart-tileset` and all listed 32rogues crops are
project-approved but not in
`atlas-groups.json`, so direct PNG import or atlas metadata updates are needed
before runtime use.

### `stalingrad_crumb_constitution`

Approved candidates: `interior-isometric-floor-atlas-96x96`,
`interior-isometric-walls-atlas-704x520`,
`craftpix-cyberpunk-icon-01-32x32`,
`craftpix-cyberpunk-icon-33-32x32`,
`seth-boyles-32rogues-animal-rat-32x32`,
`seth-boyles-32rogues-rogue-elderly-man-32x32`,
`seth-boyles-32rogues-item-scroll-32x32`,
`seth-boyles-32rogues-item-water-bottle-32x32`,
`craftpix-stalingrad-station-regular-1-idle-128x128-sheet`,
`craftpix-stalingrad-station-regular-1-idle-alt-128x128-sheet`,
`craftpix-stalingrad-station-regular-1-walk-128x128-sheet`,
`craftpix-stalingrad-station-regular-2-idle-128x128-sheet`,
`craftpix-stalingrad-station-regular-2-idle-alt-128x128-sheet`,
`craftpix-stalingrad-station-regular-2-walk-128x128-sheet`,
`craftpix-stalingrad-station-regular-3-idle-128x128-sheet`,
`craftpix-stalingrad-station-regular-3-idle-alt-128x128-sheet`, and
`craftpix-stalingrad-station-regular-3-walk-128x128-sheet`. The CraftPix
station-regular sheets are imported only as future non-combat ambience
candidates for respectful station regular or public-court participant staging;
attack, hurt, dead, special, jump, and run archive states remain excluded from
source, processed folders, atlas metadata, and runtime use.

Conditional or held candidates:

- `craftpix-cyberpunk-icon-08-32x32` is project-approved and atlas-grouped, but
  it is not selected for Stalingrad in `asset-selections.json`; update metadata
  before using it here.
- `craftpix-cyberpunk-icon-19-32x32` remains rejected because of the Stalingrad
  and metro tone risk.
- `craftpix-tiny-hero-walk-dust-sheet` frames 0-5 and
  `craftpix-tiny-hero-jump-dust-sheet` frames 0-2 stay conditional for
  bench/railing hops or pickup feedback.

Generated fallback: all `stalingrad-crumb-constitution-*` generated quest pack
assets and relevant player pose drafts stay unwired.

Missing: station ticket machines, broken screens, benches, railings, platform
edge, corridor reveal art, dedicated route-scrap/controller-mark states, modern
metro commuter and tourist variants, cleaner-spray VFX, and low-light player
poses.

First safe runtime target: defer until 32rogues crop atlas metadata or direct
visual-theme imports are added. A future ambient actor pass can review frame
timing and placements for the CraftPix station-regular idle/walk sheets without
adding combat, fail-state, or caricature behavior. A future prop pass can layer
`seth-boyles-32rogues-item-scroll-32x32` onto `item_stalingrad_route_scrap`
while keeping `craftpix-cyberpunk-icon-33-32x32` as route UI or fallback.

Validation notes: current runtime already decorates this target with
`craftpix-cyberpunk-icon-33-32x32`. Runtime tests should assert the route-scrap
visual, preserve objective progression, and keep
`craftpix-cyberpunk-icon-19-32x32` absent.

### `ratp_controller_checkpoint`

Approved candidates: `interior-isometric-floor-atlas-96x96`,
`interior-isometric-walls-atlas-704x520`,
`craftpix-cyberpunk-icon-01-32x32`,
`craftpix-cyberpunk-icon-08-32x32`,
`craftpix-cyberpunk-icon-33-32x32`,
`seth-boyles-32rogues-animal-rat-32x32`,
`seth-boyles-32rogues-rogue-elderly-man-32x32`,
`seth-boyles-32rogues-item-scroll-32x32`,
`seth-boyles-32rogues-item-coin-32x32`,
`seth-boyles-32rogues-item-coin-stack-32x32`, and
`seth-boyles-32rogues-item-water-bottle-32x32`.

Conditional or held candidates:

- `craftpix-cyberpunk-icon-19-32x32` remains rejected unless a future owner tone
  review explicitly reverses the decision.
- `craftpix-tiny-hero-walk-dust-sheet` frames 0-5 and
  `craftpix-tiny-hero-jump-dust-sheet` frames 0-2 stay optional for hop or
  pickup feedback.

Generated fallback: all `ratp-controller-checkpoint-*` generated quest pack
assets plus shared quest sheets and player pose drafts stay unwired.

Missing: RATP-specific validator, ticket gate, queue lane, cone, clipboard,
route-tag, bottle-cap-ticket props, controller/commuter line-of-sight
silhouettes, social-stealth player poses, and metro corridor parallax layers.
No protected RATP logos or baked text should be added.

First safe P6.8.1 runtime target: defer until the needed crop can be loaded
through visual-theme data. A future small pass can layer
`seth-boyles-32rogues-item-coin-stack-32x32` on `item_metro_decoy_ticket`,
while keeping `craftpix-cyberpunk-icon-01-32x32` as fallback.

Validation notes: the decoy-ticket crop is project-approved but not
atlas-grouped. Runtime/e2e checks should assert the decoy-ticket visual,
preserve checkpoint objective progression, and keep
`craftpix-cyberpunk-icon-19-32x32` absent.

### `republique_president_strike`

Approved candidates: `generic-isometric-jumpstart-tileset`,
`craftpix-cyberpunk-icon-33-32x32`,
`seth-boyles-32rogues-rogue-shopkeep-32x32`,
`seth-boyles-32rogues-rogue-elderly-woman-32x32`, and
`seth-boyles-32rogues-item-page-32x32`. CraftPix batch1 adds
`craftpix-ruins-brown-gray-2` as a decorative runtime rubble accent and holds
blue-gray ruin/statue pieces for future exact placement review.

Conditional or held candidates:

- `craftpix-cyberpunk-icon-01-32x32` and
  `craftpix-cyberpunk-icon-08-32x32` are approved globally but do not have
  Republique target-use metadata; update `asset-selections.json` before using
  them for this quest.
- `craftpix-tiny-hero-walk-dust-sheet` frames 0-5 and
  `craftpix-tiny-hero-jump-dust-sheet` frames 0-2 stay conditional for crowd
  parting or perch feedback.
- `craftpix-cyberpunk-icon-19-32x32` remains rejected.

Generated fallback: all `republique-president-strike-*` generated quest pack
assets plus shared generated quest sheets and player pose drafts stay unwired.

Missing: civic plaza scene, banner ropes, police barriers, scooters, union
balloons, snack stand, signal cart, crowd bands, opened route, protest
backgrounds, and strike-specific player poses.

First safe P6.8.1 runtime target: a non-collision
`craftpix-cyberpunk-icon-33-32x32` visual on `prop_republique_signal_cart` is a
possible low-risk pass because the asset is already project-approved, in the
`ui` atlas group, and loaded by the default visual theme. Defer
`seth-boyles-32rogues-item-page-32x32` route-tag art until direct import or
atlas metadata is added.

Validation notes: the approved crop candidates are project-approved only and
not atlas-grouped. Runtime tests should verify the signal-cart visual does not
alter collision/progression and that rejected cyber icon 19 remains absent.

## CraftPix Batch2 Runtime Update

P6.14 imports selected owner-approved CraftPix assets through
`scripts/assets/import_craftpix_batch2_assets.js`. The default visual theme
wires only small direct-PNG decorative overlays so the runtime stays inside the
current startup budget:

- `bois_de_vincennes_free_party`: low bush, flower bush, fern, small stone,
  chanterelles, and a soft cloud accent.
- `catacombes_bass_below`: blue-green crystal, mushroom, and small stone accent.
- `cafe_marais_gallery_gaze`: envelope note on the gallery plinth.
- `river_quais_fanfare_signal`: small promenade bench over the existing bench
  row blockout.
- `republique_president_strike`: envelope/route-note accent near the signal
  cart area.

The batch also imports held candidates for future work: no-shadow rocks and
bush variants, cave rocks/crystals, forest mushrooms, green-zone props, small
cloud and large backdrop candidates, mine/loot/paint icons, and extra animal
sheets. P8.7 selected a small animal subset for non-interactive ambient actors:
hare, grouse, cat, dog, and rat sheets. Remaining animal variants stay out of
runtime until a future crop, actor, parallax, UI, or quest-object pass selects
exact uses. Zombie/soldier/raider combat sheets, side-view road gameplay
surfaces, and body-horror/horror-heavy pieces are rejected or held out for this
pass. A later dedicated Stalingrad import selected only idle/walk CraftPix
station-regular sheets from the previously held homelessness-themed archive;
P8.7 wires one idle station-regular sheet as Stalingrad ambience while combat,
hurt/dead, special, jump, and run states remain excluded.

Validation notes: runtime-wired batch2 assets are project-approved only, not
commercial-approved, and loaded as direct PNG runtime sprites. Browser debug/e2e
coverage should assert direct loading, target placement, and absence of held
batch2 animal/icon candidates.

## Next Runtime-Pass Queue

Recommended first P6.8.1 target: Bois forest decoration replacement using the
existing `forest` atlas group:

- Exact asset IDs: `bois-de-vincennes-forest-tileset-32x32`,
  `bois-de-vincennes-forest-rocks-124x124-sheet`,
  `bois-de-vincennes-forest-leaves-32x32-sheet`,
  `bois-de-vincennes-forest-tree-1`, `bois-de-vincennes-forest-tree-2`, and
  `bois-de-vincennes-forest-tree-3`.
- Required manifest or atlas updates: none expected for this first pass because
  all six IDs are already project-approved and grouped in `atlas-groups.json`.
- Expected debug/e2e assertions: selected forest assets appear in visual-theme
  debug state, generated Bois fallback assets stay absent from runtime use, and
  the Bois quest remains playable with existing saves.
- Screenshot needs: one desktop screenshot and one mobile-like screenshot of
  the Bois zone showing readable trees, leaves, and rocks with no UI overlap and
  no collision/progression changes.
- Performance risk: low; the selected assets are already reviewed and grouped,
  but the runtime pass must still run `npm run build` and
  `npm run performance:budgets`.

Deferred alternative 1: Catacombes cave decoration replacement using the
existing `catacombes` atlas group. Exact asset IDs:
`catacombes-cave-tileset-32x32`, `catacombes-cave-decorations-32x32-sheet`,
and `catacombes-cave-minerals-32x32-sheet`. Defer Foozle hazards until puzzle
state usage is explicit.

Deferred alternative 2: Republique signal-cart icon decoration using
`craftpix-cyberpunk-icon-33-32x32` from the existing `ui` atlas group. This has
low metadata overhead but narrower visible payoff than the Bois forest pass.

Metadata cautions for later runtime work:

- `owner-approved-critters` and `craftpix-owlet-monster-sheets` in
  `asset-selections.json` are group-level review labels, not manifest asset
  IDs.
- `generic-isometric-jumpstart-tileset` and all 32rogues derivative crops are
  project-approved manifest entries but are not currently in
  `atlas-groups.json`.
- The `metro` atlas group contains interior assets reused for cafe, street,
  station, and corridor blockouts; its group name is narrower than its planned
  reuse.
- `craftpix-cyberpunk-icon-08-32x32` is not selected for Stalingrad in
  `asset-selections.json`, despite earlier TODO wording.

Validation run for this planning pass:
`node scripts/assets/validate_assets.js --scope=project` passed during the
subagent review. Focused runtime or browser validation remains part of the
future P6.8.1 implementation PR because this pass does not wire assets into
gameplay.

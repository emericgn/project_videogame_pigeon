# External Asset Imports

Status: Draft
Date: 2026-06-23

This file explains the curated external art batch imported for P6. The project
is non-commercial, and the project owner confirmed artist approval for the
attached packs on 2026-06-23. Runtime use is gated by
`approved_for_project_use`; future commercial releases must also pass
`approved_for_commercial_use`.

## First Imported Batch

The import command is:

```sh
node scripts/assets/import_curated_external_assets.js
```

It copies selected PNGs unchanged from owner-provided archives into
`assets/source/external/<pack-id>/` and `assets/processed/<category>/`, then
updates `assets/licenses/asset_manifest.json` and
`assets/licenses/ATTRIBUTION.md`.

Imported pack coverage:

| Pack | Author | Imported use | Project use | Commercial release |
| --- | --- | --- | --- | --- |
| Modular isometric walls/floors | KipperFalcon | Interior floor and wall atlases | approved | not marked approved |
| 2D Isometric Cave tiles | KipperFalcon | Catacombes cave tiles, decorations, minerals | approved | not marked approved |
| Forest Isometric Pack Free | KipperFalcon | Bois de Vincennes tiles, rocks, leaves, trees | approved | not marked approved |
| Isometric Asset Jumpstart Pack | Philtacular | Generic isometric reference tileset | approved | not marked approved |
| Pixel Trap Pack | Baldur per embedded README; current itch page credits David; distributed by Foozle | Puzzle trap sheets and saw transition | approved | approved |
| CraftPix freebie packs | CraftPix | Mineral, cyber, undead, enemy, and dust VFX candidates | approved | approved where CraftPix freebie license applies |
| 32rogues | Seth Boyles | Animal, monster, rogue, and item sheets | approved | not marked approved |
| Critters | Unknown artist; owner has artist approval | Wolf, boar, and stag sheets | approved | not marked approved |

This is a personal non-commercial project. Critters remain project-approved
from the owner's artist approval, but they are not marked commercial-approved
because the archive lacks embedded author/source/license metadata. If the game
ever targets commercial release, the owner will obtain and record the artists'
commercial approval before changing `approved_for_commercial_use`.

## Processed Assets Added

Environment and tiles:

- `assets/processed/tilesets/interior-isometric-floor-atlas-96x96.png`
- `assets/processed/tilesets/interior-isometric-walls-atlas-704x520.png`
- `assets/processed/tilesets/catacombes-cave-tileset-32x32.png`
- `assets/processed/tilesets/bois-de-vincennes-forest-tileset-32x32.png`
- `assets/processed/tilesets/generic-isometric-jumpstart-tileset.png`

Props and item sheets:

- `assets/processed/props/catacombes-cave-decorations-32x32-sheet.png`
- `assets/processed/props/catacombes-cave-minerals-32x32-sheet.png`
- `assets/processed/props/bois-de-vincennes-forest-rocks-124x124-sheet.png`
- `assets/processed/props/bois-de-vincennes-forest-leaves-32x32-sheet.png`
- `assets/processed/props/bois-de-vincennes-forest-tree-1.png`
- `assets/processed/props/bois-de-vincennes-forest-tree-2.png`
- `assets/processed/props/bois-de-vincennes-forest-tree-3.png`
- `assets/processed/props/seth-boyles-32rogues-items-sheet.png`

Puzzle hazards:

- `assets/processed/puzzles/foozle-fire-trap-level-1-sheet.png`
- `assets/processed/puzzles/foozle-lightning-trap-level-1-sheet.png`
- `assets/processed/puzzles/foozle-magic-trap-level-1-sheet.png`
- `assets/processed/puzzles/foozle-saw-trap-level-1-sheet.png`
- `assets/processed/puzzles/foozle-saw-trap-level-1-transition-sheet.png`
- `assets/processed/puzzles/foozle-toxic-trap-level-1-sheet.png`

UI and quest icons:

- `assets/processed/ui/craftpix-mineral-icon-01-32x32.png`
- `assets/processed/ui/craftpix-mineral-icon-10-32x32.png`
- `assets/processed/ui/craftpix-mineral-icon-20-32x32.png`
- `assets/processed/ui/craftpix-mineral-icon-36-32x32.png`
- `assets/processed/ui/craftpix-cyberpunk-icon-01-32x32.png`
- `assets/processed/ui/craftpix-cyberpunk-icon-08-32x32.png`
- `assets/processed/ui/craftpix-cyberpunk-icon-19-32x32.png`
- `assets/processed/ui/craftpix-cyberpunk-icon-33-32x32.png`
- `assets/processed/ui/craftpix-undead-loot-icon-01-32x32.png`
- `assets/processed/ui/craftpix-undead-loot-icon-07-32x32.png`
- `assets/processed/ui/craftpix-undead-loot-icon-25-32x32.png`
- `assets/processed/ui/craftpix-undead-loot-icon-40-32x32.png`

Enemies, creatures, and VFX:

- `assets/processed/enemies/craftpix-owlet-monster-idle-sheet.png`
- `assets/processed/enemies/craftpix-owlet-monster-run-sheet.png`
- `assets/processed/enemies/craftpix-owlet-monster-attack-sheet.png`
- `assets/processed/enemies/craftpix-owlet-monster-death-sheet.png`
- `assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png`
- `assets/processed/enemies/seth-boyles-32rogues-monsters-sheet.png`
- `assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png`
- `assets/processed/enemies/owner-approved-critter-wolf-idle-sheet.png`
- `assets/processed/enemies/owner-approved-critter-wolf-run-sheet.png`
- `assets/processed/enemies/owner-approved-critter-boar-idle-sheet.png`
- `assets/processed/enemies/owner-approved-critter-stag-idle-sheet.png`
- `assets/processed/vfx/craftpix-tiny-hero-walk-dust-sheet.png`
- `assets/processed/vfx/craftpix-tiny-hero-jump-dust-sheet.png`

## Hold For Later

These attached packs were not imported in the first batch or should be reviewed
before import:

- `FreeEnvironment.zip`
- `isometric tileset.zip`
- `isometric tileset.7z`
- `Free  Effect Bullet Impact Explosion 32x32 V1.rar`
- `TopDown Vehicles v1.17.zip`
- `TrapPackDemo.c3p`
- `watertiles-auto.tsx`

Use them later only after matching them to a real gameplay need, recording
source/license/author evidence, and importing selected PNGs through a manifest
entry.

## Next Owner Review

Start with these groups:

1. Bois de Vincennes: forest tiles, trees, rocks, leaves, and creature sheets.
2. Catacombes: cave tiles, minerals, cave decorations, undead icons, and trap
   hazards.
3. Metro/RATP: cyber icons that can read as checkpoint, route, device, or alert
   UI.

After review, keep approved assets in the manifest, reject mismatched assets by
setting `approved_for_project_use` to `false`, then build atlas groups before
runtime wiring.

The per-quest reuse plan is tracked in `docs/P6_QUEST_ASSET_REUSE_PLAN.md`.
Exact cell/frame choices are tracked in
`assets/atlases/paris_paper_cutout/asset-selections.json`, and reviewed atlas
groups are tracked in `assets/atlases/paris_paper_cutout/atlas-groups.json`.

## CraftPix Batch1 Imported Packs

The import command is:

```sh
node scripts/assets/import_craftpix_batch1_assets.js
```

This batch uses owner-provided CraftPix archives from `/Users/emegon/Downloads/batch1`.
The project owner confirmed non-commercial artist approval for this personal
project on 2026-06-23. The embedded license files point to
`https://craftpix.net/file-licenses/`, and the manifest keeps these new entries
`approved_for_project_use: true` and `approved_for_commercial_use: false` until
commercial rights are explicitly reverified.

Subagents performed read-only archive inventory in parallel:

- Trees, bridges, and roads: confirmed the second path-and-road zip is a
  byte-identical duplicate and should not be imported separately.
- UI icons, glassblower workshop, and crystals: identified exact-cell review
  needs for UI and cafe/gallery props.
- Ruins, cursed land, and undead tilesets: separated neutral Catacombes/rubble
  candidates from horror/body-heavy material that should stay held or rejected.

Imported pack coverage:

| Pack | Imported use | Project use | Commercial release |
| --- | --- | --- | --- |
| Free Top-Down Trees Pixel Art | Selected plain, moss, and broken tree candidates | approved | not marked approved |
| Free Bridges Top-Down Pixel Art Asset Pack | Bridge and water-animation source sheets | approved | not marked approved |
| Free Path and Road Top-Down Pixel Tileset | Road, grass path, and ground-grass candidate sheets | approved | not marked approved |
| Free Basic Pixel Art Fantasy Icons 16x16 | Whole UI icon sheet for future exact-cell review | approved | not marked approved |
| Free Glassblowers Workshop Top-Down Pixel Art Asset | Interior objects, walls, doors/windows, forge, and light sheet candidates | approved | not marked approved |
| Top-Down Crystals Pixel Art | Black, white, and small yellow crystal props | approved | not marked approved |
| Free Top-Down Ruins Pixel Art | Neutral blue-gray and brown-gray ruin/rubble candidates | approved | not marked approved |
| Free Cursed Land Top-Down Pixel Art Tileset | Dark ground, bridge, water-coast, rock, and ruin candidates | approved | not marked approved |
| Free Undead Tileset Top Down Pixel Art | Rocky ground, bones, skull pile, ruin, and crystal candidates | approved | not marked approved |

Runtime wiring in this batch is intentionally narrow. The default visual theme
preloads only these new reviewed IDs:

- `craftpix-topdown-tree-plain-2`
- `craftpix-topdown-tree-broken-4`
- `craftpix-undead-bones-6`
- `craftpix-crystal-yellow-3`
- `craftpix-ruins-brown-gray-2`
- `craftpix-glassblower-light-animation-sheet`

They are placed as decorative-only overlays in Bois de Vincennes, Catacombes,
Le Marais, and Republique. They do not affect collision, quest progression,
hit areas, or authored content-pack data.

## CraftPix Batch2 Imported Packs

The import command is:

```sh
node scripts/assets/import_craftpix_batch2_assets.js
```

This batch uses owner-provided CraftPix archives from `/Users/emegon/Downloads`.
The project owner confirmed non-commercial artist approval for this personal
project on 2026-06-23. Embedded license files point to
`https://craftpix.net/file-licenses/`, and the manifest keeps these entries
`approved_for_project_use: true` and `approved_for_commercial_use: false` until
commercial rights are explicitly reverified.

Subagents performed read-only archive inventory in parallel:

- Nature and terrain: selected no-shadow top-down bushes, ferns, rocks, small
  forest mushrooms, and held side-view tree/bush/rock packs for backdrop review
  only.
- Cave and dungeon: selected neutral cave rocks, crystals, and mushrooms while
  rejecting body-horror, occult, guillotine, combat
  trap, and skull-heavy material for this pass.
- Backgrounds: selected sky/nature/street backdrop candidates for future
  parallax work, with side-view roads and crosswalks rejected as gameplay
  surfaces.
- Character sprites: selected top-down animal sheets as future ambient actor or
  Bois obstacle candidates while rejecting zombie, soldier, raider, and
  homelessness-themed combat sheets for the current tone and gameplay scope.
- UI and item icons: selected transparent utility, envelope, feather, wrench,
  and pigment-crate candidates while holding backed icons, fantasy RPG panels,
  baked text, weapons, occult items, and unrelated RPG loot.
- Duplicate check: bridge, top-down tree, crystal, cursed-land, undead, and
  glassblower archives already imported by batch1 were byte-identical and were
  not reimported.

Imported pack coverage:

| Pack | Imported use | Project use | Commercial release |
| --- | --- | --- | --- |
| Free Top-Down Bushes Pixel Art | Selected no-shadow bushes and fern props | approved | not marked approved |
| Free Rocks And Stones Top-Down Pixel Art | Selected no-shadow rocks | approved | not marked approved |
| Free Top-Down Pixel Art Cave Objects | Neutral cave rocks, crystals, mushroom, and web | approved | not marked approved |
| Free Forest Objects Top-Down Pixel Art | Chanterelles and mushroom props | approved | not marked approved |
| Free Green Zone Tileset Pixel Art | Small bench, bush, stone, and fountain candidates | approved | not marked approved |
| Free Clouds Pixel Art Asset Pack | Small cloud accents | approved | not marked approved |
| Free Sky With Clouds Background Pixel Art Set | Sky backdrop candidate | approved | not marked approved |
| Free Nature Backgrounds Pixel Art | Nature backdrop candidate | approved | not marked approved |
| Free Pixel Art Street 2D Backgrounds | Non-walkable city backdrop candidates | approved | not marked approved |
| Free Pixel Art Icons For Mine Location | Lantern and rope utility icons | approved | not marked approved |
| Free Paint Pixel Art Icon Pack | Pigment-crate and art-supply candidates | approved | not marked approved |
| Free 40 Loot Icons Pixel Art | Feather, envelope, and wrench candidates | approved | not marked approved |
| Free Top-Down Hunt Animals Pixel Sprite Pack | Top-down boar, hare, fox, and bird sheets | approved | not marked approved |
| Free Street Animal Pixel Art Asset Pack | Side-view rat, cat, and dog flavor sheets | approved | not marked approved |

Runtime wiring in this batch is intentionally narrow. The default visual theme
uses only small reviewed decorative assets as direct PNG runtime sprites:

- `craftpix-green-zone-bush-17-50x25`
- `craftpix-topdown-bush-pink-flowers-32x32`
- `craftpix-topdown-fern-1-32x32`
- `craftpix-green-zone-stone-6-70x44`
- `craftpix-forest-chanterelles-1-32x32`
- `craftpix-cave-crystal-blue-green-32x32`
- `craftpix-cave-mushroom-1-light-32x32`
- `craftpix-green-zone-bench-1-45x22`
- `craftpix-cloud-white-shape-2-144x33`
- `craftpix-loot-envelope-32x32`

They are placed as decorative-only overlays in Bois de Vincennes, Catacombes,
Le Marais, Quais de Seine, and Republique. They do not affect collision, quest
progression, hit areas, or authored content-pack data. Imported animal sheets,
large backdrops, alternate icons, and side-view flavor sheets remain candidates
until a future actor, parallax, UI, or crop-review task selects exact runtime
uses.

## CraftPix Stalingrad Ambient Actor Import

This import uses the owner-provided archive
`/Users/emegon/Downloads/craftpix-net-724171-free-homeless-character-sprite-sheets-pixel-art.zip`.
The project owner explicitly requested this attached pack for Stalingrad
ambience on 2026-06-23. The embedded license file points to
`https://craftpix.net/file-licenses/`, and the manifest keeps these entries
`approved_for_project_use: true` and `approved_for_commercial_use: false` until
commercial rights are explicitly reverified.

Only idle and walk sheets were imported. Attack, hurt, dead, special, jump,
run, PSD, preview, coupon, and URL/coupon art files were not copied into
processed runtime folders. Future runtime use must keep these as respectful
station regular or public-court participant ambience, not caricature, enemies,
combat actors, fail-state actors, or misery punchlines.

Processed character sheets added:

- `assets/processed/characters/craftpix-stalingrad-station-regular-1-idle-128x128-sheet.png`
- `assets/processed/characters/craftpix-stalingrad-station-regular-1-idle-alt-128x128-sheet.png`
- `assets/processed/characters/craftpix-stalingrad-station-regular-1-walk-128x128-sheet.png`
- `assets/processed/characters/craftpix-stalingrad-station-regular-2-idle-128x128-sheet.png`
- `assets/processed/characters/craftpix-stalingrad-station-regular-2-idle-alt-128x128-sheet.png`
- `assets/processed/characters/craftpix-stalingrad-station-regular-2-walk-128x128-sheet.png`
- `assets/processed/characters/craftpix-stalingrad-station-regular-3-idle-128x128-sheet.png`
- `assets/processed/characters/craftpix-stalingrad-station-regular-3-idle-alt-128x128-sheet.png`
- `assets/processed/characters/craftpix-stalingrad-station-regular-3-walk-128x128-sheet.png`

No runtime/theme code was edited for this import. Atlas grouping is deferred
until a future ambient actor placement pass defines frame timing, placement,
and browser smoke coverage.

## CraftPix Batch1 Processed Assets Added

Trees and nature props:

- `assets/processed/props/craftpix-topdown-tree-plain-1.png`
- `assets/processed/props/craftpix-topdown-tree-plain-2.png`
- `assets/processed/props/craftpix-topdown-tree-moss-1.png`
- `assets/processed/props/craftpix-topdown-tree-broken-4.png`

Roads, bridges, water, and terrain:

- `assets/processed/tilesets/craftpix-bridges-topdown-tileset.png`
- `assets/processed/vfx/craftpix-bridges-water-animation-sheet.png`
- `assets/processed/tilesets/craftpix-path-road1-tileset.png`
- `assets/processed/tilesets/craftpix-path-road2-tileset.png`
- `assets/processed/tilesets/craftpix-path-road1-grass-tileset.png`
- `assets/processed/tilesets/craftpix-path-ground-grass-tileset.png`
- `assets/processed/tilesets/craftpix-cursed-land-ground-tileset.png`
- `assets/processed/tilesets/craftpix-cursed-land-bridges-tileset.png`
- `assets/processed/tilesets/craftpix-cursed-land-water-coasts-tileset.png`
- `assets/processed/tilesets/craftpix-undead-ground-rocks-tileset.png`

Cafe, gallery, UI, VFX, and underground props:

- `assets/processed/ui/craftpix-fantasy-ui-icons-16x16-sheet.png`
- `assets/processed/props/craftpix-glassblower-interior-objects-sheet.png`
- `assets/processed/props/craftpix-glassblower-doors-windows-sheet.png`
- `assets/processed/tilesets/craftpix-glassblower-walls-interior-tileset.png`
- `assets/processed/vfx/craftpix-glassblower-light-animation-sheet.png`
- `assets/processed/props/craftpix-glassblower-forge-prop.png`
- `assets/processed/props/craftpix-crystal-black-1.png`
- `assets/processed/props/craftpix-crystal-white-1.png`
- `assets/processed/props/craftpix-crystal-yellow-3.png`
- `assets/processed/props/craftpix-ruins-blue-gray-1.png`
- `assets/processed/props/craftpix-ruins-blue-gray-3.png`
- `assets/processed/props/craftpix-ruins-brown-gray-2.png`
- `assets/processed/props/craftpix-cursed-land-rock-1.png`
- `assets/processed/props/craftpix-cursed-land-ruins-2-1.png`
- `assets/processed/props/craftpix-undead-bones-6.png`
- `assets/processed/props/craftpix-undead-skull-pile.png`
- `assets/processed/props/craftpix-undead-ruin-1.png`
- `assets/processed/props/craftpix-undead-crystal-1.png`

## CraftPix Batch1 Hold For Later

Keep these assets out of runtime until a future exact-cell or crop review:

- Bridge sheet pieces and water animation frames.
- Whole fantasy UI icon sheet, especially fantasy weapons, armor, spell, skull,
  and unrelated RPG icons.
- Glassblower interior object, doors/windows, forge, exterior, and character
  sheets except the promoted warm-light frame.
- Large top-down tree variants and all baked-shadow tree variants.
- Cursed-land body-horror plants, veins, eye plants, fetuses, meat flowers,
  tentacles, and heavy horror props.
- Skull-heavy undead props outside Catacombes, and any undead/cursed material
  in Stalingrad or RATP contexts without explicit tone review.

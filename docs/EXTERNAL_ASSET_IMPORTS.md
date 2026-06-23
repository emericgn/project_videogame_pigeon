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

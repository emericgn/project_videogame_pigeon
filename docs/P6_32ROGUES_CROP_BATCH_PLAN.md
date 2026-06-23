# P6 32rogues Crop Batch Plan

Status: Ready for P6.5.2.2
Date: 2026-06-23

This plan covers P6.5.2.1 only. It prepares the deterministic crop batch for
promoted Seth Boyles 32rogues cells that need standalone game-ready PNGs. It
does not create PNG crops, update `assets/licenses/asset_manifest.json`, wire
assets into gameplay, or pack atlases.

Inputs:

- `assets/atlases/paris_paper_cutout/asset-selections.json`
- `assets/atlases/paris_paper_cutout/atlas-groups.json`
- `docs/P6_QUEST_ASSET_REUSE_PLAN.md`
- `docs/PIXEL_ART_RULES.md`
- `docs/ASSET_PIPELINE.md`

Selection rules:

- Include only 32rogues entries with
  `decision: "promote-selected-cells-only"`.
- Include only the listed `selectedCells`.
- Exclude every `hold` and `reject` entry from
  `asset-selections.json`.
- Exclude whole-asset promotes and frame promotes because they already point to
  standalone files or sheets outside this 32rogues crop batch.
- Preserve exact 32 x 32 pixel source rectangles. The coordinate system is
  1-based row and column; `rect` is `[x, y, width, height]` in source pixels.
- Keep derivative manifest entries project-approved only unless commercial
  rights are reverified.

## Batch Summary

Planned crop count: 22 standalone PNGs.

All proposed filenames are lowercase kebab-case and include the source family,
cell type, cell ID, and source dimensions.

`atlas-groups.json` is metadata-only for this task and does not currently list
these 32rogues crop derivatives. The cropped PNGs can become future atlas
members only after P6.5.2.2 creates them and P6.5.2.3 adds provenance.

| Source sheet | Target processed folder | Crop count |
| --- | --- | ---: |
| `assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png` | `assets/processed/enemies` | 8 |
| `assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png` | `assets/processed/enemies` | 5 |
| `assets/processed/props/seth-boyles-32rogues-items-sheet.png` | `assets/processed/props` | 9 |

Approval note for every crop in this plan: the source sheet is
`approvedForProjectUse: true` and `approvedForCommercialUse: false` in
`asset-selections.json`. The corresponding manifest source entries are
project-approved for this non-commercial game, not commercial release. P6.5.2.3
must keep derivative crop entries `approved_for_project_use: true`,
`project_use_scope: "non-commercial"`, and
`approved_for_commercial_use: false` unless commercial rights are rechecked and
recorded.

## Animals Sheet

Source sheet path:
`assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png`

Target processed folder:
`assets/processed/enemies`

Source asset ID:
`seth-boyles-32rogues-animals-sheet`

| Cell ID | Label | Row | Column | Rect | Proposed output filename | Intended quest/use | Approval/commercial-rights note |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| `cat` | small cafe or terrace cat | 4 | 1 | `[0, 96, 32, 32]` | `seth-boyles-32rogues-animal-cat-32x32.png` | `cafe_marais_gallery_gaze`, `street_terrasses_table_republic` as a small cafe or terrace cat. | Project-approved only; not commercially approved. |
| `dog` | small table dog | 5 | 1 | `[0, 128, 32, 32]` | `seth-boyles-32rogues-animal-dog-32x32.png` | `street_terrasses_table_republic` as a table-dog social obstacle or ambience prop. | Project-approved only; not commercially approved. |
| `puppy` | small park dog | 5 | 2 | `[32, 128, 32, 32]` | `seth-boyles-32rogues-animal-puppy-32x32.png` | `bois_de_vincennes_free_party`, `street_terrasses_table_republic` as a small park or terrace dog. | Project-approved only; not commercially approved. |
| `rat` | metro rat | 7 | 9 | `[256, 192, 32, 32]` | `seth-boyles-32rogues-animal-rat-32x32.png` | `stalingrad_crumb_constitution`, `ratp_controller_checkpoint` as metro rat ambience or route clue. | Project-approved only; not commercially approved. |
| `boar` | future Bois obstacle | 10 | 8 | `[224, 288, 32, 32]` | `seth-boyles-32rogues-animal-boar-32x32.png` | `bois_de_vincennes_free_party` as a future nature obstacle candidate. | Project-approved only; not commercially approved. |
| `seagull` | quais bird | 12 | 1 | `[0, 352, 32, 32]` | `seth-boyles-32rogues-animal-seagull-32x32.png` | `river_quais_fanfare_signal` as quay bird ambience or music-page pressure. | Project-approved only; not commercially approved. |
| `mallard` | river duck | 15 | 3 | `[64, 448, 32, 32]` | `seth-boyles-32rogues-animal-mallard-32x32.png` | `river_quais_fanfare_signal`, `bois_de_vincennes_free_party` as river or lake bird ambience. | Project-approved only; not commercially approved. |
| `swan` | park or river swan | 15 | 4 | `[96, 448, 32, 32]` | `seth-boyles-32rogues-animal-swan-32x32.png` | `river_quais_fanfare_signal`, `bois_de_vincennes_free_party` as a readable park or river obstacle. | Project-approved only; not commercially approved. |

Excluded from this sheet:

- All other cells in
  `assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png` are
  excluded by the source `rejectedNote`: they read as non-Paris wildlife or
  weak quest fits.

## Rogues Sheet

Source sheet path:
`assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png`

Target processed folder:
`assets/processed/enemies`

Source asset ID:
`seth-boyles-32rogues-rogues-sheet`

| Cell ID | Label | Row | Column | Rect | Proposed output filename | Intended quest/use | Approval/commercial-rights note |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| `baker` | cafe staff | 6 | 4 | `[96, 160, 32, 32]` | `seth-boyles-32rogues-rogue-baker-32x32.png` | `cafe_marais_gallery_gaze`, `street_terrasses_table_republic` as cafe staff or terrace service ambience. | Project-approved only; not commercially approved. |
| `scholar` | critic or gallery crowd | 6 | 6 | `[160, 160, 32, 32]` | `seth-boyles-32rogues-rogue-scholar-32x32.png` | `cafe_marais_gallery_gaze` as critic, gallery crowd, or small social-stealth read. | Project-approved only; not commercially approved. |
| `shopkeep` | shopkeeper or stand operator | 7 | 3 | `[64, 192, 32, 32]` | `seth-boyles-32rogues-rogue-shopkeep-32x32.png` | `river_quais_fanfare_signal`, `republique_president_strike` as stand operator, bouquiniste-adjacent crowd, or snack-stand candidate. | Project-approved only; not commercially approved. |
| `elderly-woman` | ambient pedestrian | 7 | 4 | `[96, 192, 32, 32]` | `seth-boyles-32rogues-rogue-elderly-woman-32x32.png` | `cafe_marais_gallery_gaze`, `republique_president_strike` as ambient pedestrian or crowd texture. | Project-approved only; not commercially approved. |
| `elderly-man` | ambient pedestrian | 7 | 5 | `[128, 192, 32, 32]` | `seth-boyles-32rogues-rogue-elderly-man-32x32.png` | `stalingrad_crumb_constitution`, `ratp_controller_checkpoint` as ambient metro pedestrian or commuter social obstacle. | Project-approved only; not commercially approved. |

Excluded from this sheet:

- All fantasy, combat, mage, knight, and weapon-bearing cells in
  `assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png` are
  excluded by the source `rejectedNote`.

## Items Sheet

Source sheet path:
`assets/processed/props/seth-boyles-32rogues-items-sheet.png`

Target processed folder:
`assets/processed/props`

Source asset ID:
`seth-boyles-32rogues-items-sheet`

| Cell ID | Label | Row | Column | Rect | Proposed output filename | Intended quest/use | Approval/commercial-rights note |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| `scroll` | route scrap | 22 | 1 | `[0, 672, 32, 32]` | `seth-boyles-32rogues-item-scroll-32x32.png` | `stalingrad_crumb_constitution`, `ratp_controller_checkpoint` as route scrap, ticket clue, or checkpoint paper. | Project-approved only; not commercially approved. |
| `book` | gallery or cafe book | 22 | 2 | `[32, 672, 32, 32]` | `seth-boyles-32rogues-item-book-32x32.png` | `cafe_marais_gallery_gaze` as gallery book, cafe list, or critic clue. | Project-approved only; not commercially approved. |
| `scroll-2` | score or route page | 22 | 7 | `[192, 672, 32, 32]` | `seth-boyles-32rogues-item-scroll-2-32x32.png` | `river_quais_fanfare_signal` as score fragment or route page. | Project-approved only; not commercially approved. |
| `page` | loose page | 22 | 8 | `[224, 672, 32, 32]` | `seth-boyles-32rogues-item-page-32x32.png` | `river_quais_fanfare_signal`, `republique_president_strike` as loose score page, flyer, or civic route paper. | Project-approved only; not commercially approved. |
| `coin` | small token | 25 | 1 | `[0, 768, 32, 32]` | `seth-boyles-32rogues-item-coin-32x32.png` | `street_terrasses_table_republic`, `ratp_controller_checkpoint` as tiny token, bottle-cap ticket, or table marker. | Project-approved only; not commercially approved. |
| `coin-stack` | bottle-cap ticket token | 25 | 2 | `[32, 768, 32, 32]` | `seth-boyles-32rogues-item-coin-stack-32x32.png` | `ratp_controller_checkpoint` as bottle-cap ticket token or decoy-ticket prop. | Project-approved only; not commercially approved. |
| `bread` | crumb or terrace prop | 26 | 2 | `[32, 800, 32, 32]` | `seth-boyles-32rogues-item-bread-32x32.png` | `street_terrasses_table_republic`, `bois_de_vincennes_free_party` as bread, crumb source, or party snack prop. | Project-approved only; not commercially approved. |
| `bottle` | small bottle | 26 | 4 | `[96, 800, 32, 32]` | `seth-boyles-32rogues-item-bottle-32x32.png` | `street_terrasses_table_republic` as terrace bottle or small table prop. | Project-approved only; not commercially approved. |
| `water-bottle` | blue bottle | 26 | 5 | `[128, 800, 32, 32]` | `seth-boyles-32rogues-item-water-bottle-32x32.png` | `stalingrad_crumb_constitution`, `ratp_controller_checkpoint` as station bottle, carried object, or route clue prop. | Project-approved only; not commercially approved. |

Excluded from this sheet:

- Weapons, armor, potions, arrows, fantasy jewelry, and medieval gear in
  `assets/processed/props/seth-boyles-32rogues-items-sheet.png` are excluded by
  the source `rejectedNote`.

## Other Explicit Exclusions

These entries from `asset-selections.json` are not part of the P6.5.2.1
32rogues crop batch:

| Source asset ID | Decision | Reason |
| --- | --- | --- |
| `craftpix-cyberpunk-icon-01-32x32` | `promote-whole-asset` | Already a standalone approved UI asset, not a 32rogues cell crop. |
| `craftpix-cyberpunk-icon-08-32x32` | `promote-whole-asset` | Already a standalone approved UI asset, not a 32rogues cell crop. |
| `craftpix-cyberpunk-icon-19-32x32` | `reject` | Syringe-like read creates Stalingrad/RATP tone risk. |
| `craftpix-cyberpunk-icon-33-32x32` | `promote-whole-asset` | Already a standalone approved UI asset, not a 32rogues cell crop. |
| `craftpix-undead-loot-icon-07-32x32` | `promote-whole-asset` | Already a standalone approved UI asset, not a 32rogues cell crop. |
| `craftpix-undead-loot-icon-01-32x32` | `hold` | Skull-plaque marker candidate only; not general quest UI. |
| `craftpix-undead-loot-icon-25-32x32` | `reject` | Too occult/fantasy-book for current Catacombes use. |
| `craftpix-undead-loot-icon-40-32x32` | `hold` | Possible cave-light marker, weak fit. |
| `craftpix-mineral-icon-01-32x32` | `promote-whole-asset` | Already a standalone approved UI asset, not a 32rogues cell crop. |
| `craftpix-mineral-icon-10-32x32` | `promote-whole-asset` | Already a standalone approved UI asset, not a 32rogues cell crop. |
| `craftpix-mineral-icon-20-32x32` | `hold` | Saturated cyan reads too magical for current Catacombes palette. |
| `craftpix-mineral-icon-36-32x32` | `reject` | Bright green clashes with Catacombes palette. |
| `craftpix-tiny-hero-walk-dust-sheet` | `promote-frames` | VFX sheet frame selection, not a 32rogues cell crop. |
| `craftpix-tiny-hero-jump-dust-sheet` | `promote-frames` | VFX sheet frame selection, not a 32rogues cell crop; rejected frames 3 and 4 remain excluded. |
| `owner-approved-critters` | `hold` | Author/source remains unknown and the current pass does not crop it. |
| `craftpix-owlet-monster-sheets` | `hold` | Polished but fantasy-enemy tone has no current Paris quest role. |

## Next-Step Notes For P6.5.2.2 And P6.5.2.3

- Crop from the exact source sheet paths listed above.
- Do not crop from raw `assets/source` files in the deterministic derivative
  batch.
- Preserve transparency and pixel edges; use nearest-neighbor semantics and no
  scaling.
- Keep output dimensions 32 x 32 pixels for every crop.
- Write only the planned files under the target processed folders.
- P6.5.2.3 must add derivative manifest entries with `modified: true` and
  `modifications` describing the crop rectangle and source cell metadata.
- Do not wire any crop into gameplay until later visual-theme and browser smoke
  work chooses a quest slice and validates readability.

# P6 32rogues Crop Review

Status: Complete
Date: 2026-06-23

This review closes P6.5.2.4 for the first 32rogues derivative crop batch. It
does not wire any crop into gameplay, visual-theme data, quest logic, or atlas
loading.

Reviewed inputs:

- `docs/P6_32ROGUES_CROP_BATCH_PLAN.md`
- `assets/atlases/paris_paper_cutout/asset-selections.json`
- `assets/licenses/asset_manifest.json`
- `assets/processed/enemies/seth-boyles-32rogues-*-32x32.png`
- `assets/processed/props/seth-boyles-32rogues-*-32x32.png`
- `scripts/assets/crop_32rogues_derivatives.js`

Validation performed:

- `node scripts/assets/crop_32rogues_derivatives.js --check`
  - Confirmed all 22 crop files are present.
  - Confirmed every crop is exactly 32 x 32 pixels.
  - Confirmed crop pixels match the recorded source rectangles.
  - Confirmed each derivative manifest entry includes source asset, cell ID,
    row, column, rect, project-use approval, and non-commercial scope.
- `node scripts/assets/validate_assets.js --scope=project`
  - Passed with 170 processed files and 170 manifest entries.
  - No blocking errors.
  - Remaining warnings are expected existing draft/placeholder warnings and
    project-use-only/non-commercial approval warnings.
- Temporary contact sheet:
  - Generated outside the repo at `/tmp/p6-32rogues-crop-contact-sheet.png`.
  - Reviewed at 4x nearest-neighbor scale with a transparency checkerboard.

Visual review result:

- All eight animal crops have readable silhouettes for their intended ambient,
  obstacle, or clue roles.
- All five rogue crops read as humanoid/social NPC candidates at the planned
  32 x 32 source size.
- All nine item crops read as small props or clue objects. The coin remains a
  deliberately tiny token, but it is still suitable for the bottle-cap-ticket
  and table-marker roles listed in the batch plan.
- No crop uses a `hold` or `reject` source selection.
- No crop should return to `hold` from this review batch.

Remaining constraints:

- These crops remain approved for project use only and not approved for
  commercial release.
- Runtime wiring still belongs to later P6.6 or P6.8.1 work and must keep
  collision, interaction targets, and quest progression data-driven.

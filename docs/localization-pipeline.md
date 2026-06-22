# Localization Pipeline

The first playable uses message IDs plus localization catalogs for text that
appears in story/dialogue, UI, and item/equipment surfaces.

## Message Categories

- `story.*`: content pack text such as zone titles, exits, interactables,
  quest objectives, rewards, story arc metadata, and dialogue lines.
- `ui.*`: runtime UI text such as HUD labels, pause/settings rows, prompts,
  quest status labels, inventory chrome, and map copy.
- `item.*`: equipment catalog names, slot labels, item display names, and item
  descriptions.

Message IDs are stable contract values. Rename them only with a migration or
explicit alias plan. Prefer lowercase IDs for newly authored content, but the
catalog contract also permits existing camelCase source IDs so generated
message IDs can preserve current content references.

## Catalog Shape

Localization catalogs use `docs/contracts/localization.schema.json`.

Each message includes:

- `id`: stable message ID.
- `category`: `story`, `ui`, or `item`; this must match the ID prefix.
- `defaultMessage`: authoring fallback in the catalog default locale.
- `source`: optional pointer to the source content field.
- `translations`: locale keyed translation strings.

The first playable catalog is built in `src/localization/firstPlayableLocalization.ts`.
It derives references from current content and equipment data so existing inline
English text remains the default authoring source.

## Fallback Rules

Lookup normalizes locale tags to lowercase. Regional locales fall back to a
supported base language, so `fr-CH` resolves through `fr` when available.

When a locale is unsupported, the resolver returns the default message. When a
message exists but a translation is missing, it also returns the default
message and reports `missing-translation` in the resolution metadata. Missing
message IDs return the caller-provided fallback, or a `[missing:<id>]` marker.

## Validation

Use `validateLocalizationCatalog` to check:

- duplicate message IDs and locale declarations,
- category and ID prefix mismatches,
- empty default text or translations,
- unsupported translation locales,
- missing generated references,
- optional complete-translation enforcement for release gates.

The committed unit tests cover story, UI, item/equipment text resolution,
regional locale fallback, missing key behavior, and release-style completeness
checks.

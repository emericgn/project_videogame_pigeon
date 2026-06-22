import { describe, expect, it } from 'vitest';
import {
  firstPlayableLocalizationCatalog,
  firstPlayableLocalizationReferences,
  firstPlayableMessageIds,
  localizeFirstPlayableMessage,
} from '../../src/localization/firstPlayableLocalization';
import {
  LOCALIZATION_MESSAGE_ID_PATTERN,
  createLocalizationCatalog,
  formatMessage,
  resolveLocalizedMessage,
  validateLocalizationCatalog,
  type LocalizationCatalog,
} from '../../src/localization/localization';

describe('localization pipeline', () => {
  it('validates the committed first playable localization catalog', () => {
    expect(
      validateLocalizationCatalog(firstPlayableLocalizationCatalog, {
        references: firstPlayableLocalizationReferences,
        requiredLocales: ['en', 'fr'],
      }),
    ).toEqual({
      ok: true,
      errors: [],
    });

    expect(
      new Set(
        firstPlayableLocalizationCatalog.messages.map((message) => message.category),
      ),
    ).toEqual(new Set(['story', 'ui', 'item']));
    expect(
      firstPlayableLocalizationCatalog.messages.every((message) =>
        LOCALIZATION_MESSAGE_ID_PATTERN.test(message.id),
      ),
    ).toBe(true);
  });

  it('resolves story, UI, and item text through message ids', () => {
    expect(
      localizeFirstPlayableMessage(
        firstPlayableMessageIds.ui.inventoryTitle,
        'fr',
        'Inventory',
      ),
    ).toBe('Inventaire');

    expect(
      localizeFirstPlayableMessage(
        firstPlayableMessageIds.story.questObjective(
          'crumb_courier',
          'accepted',
        ),
        'fr',
        'Find the missing chalk tag.',
      ),
    ).toContain("Trouvez l'etiquette");

    expect(
      localizeFirstPlayableMessage(
        firstPlayableMessageIds.item.itemDisplayName('reward_tiny_beret'),
        'fr',
        'Tiny Beret',
      ),
    ).toBe('Mini beret');
  });

  it('normalizes regional locales to supported base locales', () => {
    expect(
      resolveLocalizedMessage(firstPlayableLocalizationCatalog, {
        id: firstPlayableMessageIds.story.dialogueLineText('cafeIntro', 0),
        locale: 'fr-CH',
      }),
    ).toMatchObject({
      fallbackReason: 'none',
      resolvedLocale: 'fr',
      text: expect.stringContaining('Bonjour'),
    });
  });

  it('falls back to default text for missing translations and locales', () => {
    expect(
      resolveLocalizedMessage(firstPlayableLocalizationCatalog, {
        id: firstPlayableMessageIds.story.dialogueLineText('kioskAccepted', 0),
        locale: 'fr',
      }),
    ).toMatchObject({
      fallbackReason: 'missing-translation',
      resolvedLocale: 'en',
      text: 'The chalk tag skidded past my kiosk like breaking news with corners.',
    });

    expect(
      resolveLocalizedMessage(firstPlayableLocalizationCatalog, {
        id: firstPlayableMessageIds.ui.inventoryTitle,
        locale: 'de',
      }),
    ).toMatchObject({
      fallbackReason: 'missing-locale',
      resolvedLocale: 'en',
      text: 'Inventory',
    });
  });

  it('returns caller fallback text for missing keys', () => {
    expect(
      resolveLocalizedMessage(firstPlayableLocalizationCatalog, {
        fallback: 'Fallback line',
        id: 'ui.missing_key',
        locale: 'fr',
      }),
    ).toEqual({
      fallbackReason: 'missing-message',
      id: 'ui.missing_key',
      requestedLocale: 'fr',
      resolvedLocale: 'en',
      text: 'Fallback line',
    });
  });

  it('formats variables while preserving unknown placeholders', () => {
    expect(
      formatMessage('Satchel: {count} {label} {unknown}', {
        count: 2,
        label: 'items',
      }),
    ).toBe('Satchel: 2 items {unknown}');
  });

  it('reports broken references and unsupported translation locales', () => {
    const [firstReference, ...remainingReferences] =
      firstPlayableLocalizationReferences;
    const malformedCatalog = {
      ...firstPlayableLocalizationCatalog,
      messages: [
        {
          ...firstPlayableLocalizationCatalog.messages[0],
          translations: {
            es: 'Inventario',
          },
        },
        ...firstPlayableLocalizationCatalog.messages.slice(1),
      ],
    } satisfies LocalizationCatalog;
    const missingReferenceCatalog = createLocalizationCatalog({
      id: 'missing_reference_test',
      version: '0.1.0',
      defaultLocale: 'en',
      supportedLocales: ['en'],
      references: remainingReferences,
    });

    expect(
      validateLocalizationCatalog(malformedCatalog).errors,
    ).toContain(
      `Localization message '${malformedCatalog.messages[0].id}' has unsupported locale 'es'.`,
    );
    expect(
      validateLocalizationCatalog(missingReferenceCatalog, {
        references: [firstReference],
      }).errors,
    ).toContain(
      `Missing localization message '${firstReference.id}'${
        firstReference.source ? ` for ${firstReference.source}` : ''
      }.`,
    );
  });

  it('reports malformed message ids', () => {
    const malformedCatalog = {
      ...firstPlayableLocalizationCatalog,
      messages: [
        {
          ...firstPlayableLocalizationCatalog.messages[0],
          id: 'ui.bad key',
        },
        ...firstPlayableLocalizationCatalog.messages.slice(1),
      ],
    } satisfies LocalizationCatalog;

    expect(validateLocalizationCatalog(malformedCatalog).errors).toContain(
      "Localization message 'ui.bad key' must match the localization message ID pattern.",
    );
  });

  it('can enforce complete translations when a release needs them', () => {
    expect(
      validateLocalizationCatalog(firstPlayableLocalizationCatalog, {
        requiredLocales: ['fr'],
        requireCompleteTranslations: true,
      }).errors,
    ).toContain(
      "Localization message 'story.zone.rue_des_miettes.title' is missing 'fr' translation.",
    );
  });
});

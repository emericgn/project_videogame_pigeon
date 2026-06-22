import { describe, expect, it } from 'vitest';
import { CRUMB_COURIER_REWARD_ID } from '../../src/content/firstPlayableIds';
import {
  defaultAppearanceCatalog,
  appearanceOptionIds,
} from '../../src/player/defaultAppearanceCatalog';
import {
  normalizeAppearanceForCatalog,
  resolveAppearanceRenderStyle,
  validateAppearanceCatalog,
  type AppearanceCatalog,
} from '../../src/player/appearance';
import { defaultVisualTheme } from '../../src/themes/defaultVisualTheme';

describe('player appearance customization', () => {
  it('validates the default body, feathers, and accessory catalog', () => {
    expect(validateAppearanceCatalog(defaultAppearanceCatalog)).toEqual({
      ok: true,
      errors: [],
    });
  });

  it('fills required body and feather slots with defaults', () => {
    expect(
      normalizeAppearanceForCatalog(defaultAppearanceCatalog, {
        catalogId: 'first_playable_appearance',
        slotSelections: {},
      }),
    ).toMatchObject({
      catalogId: 'first_playable_appearance',
      slotSelections: {
        body: appearanceOptionIds.bodyDefaultGray,
        feathers: appearanceOptionIds.feathersParisGray,
      },
    });
  });

  it('drops malformed selections and locked accessories', () => {
    const normalized = normalizeAppearanceForCatalog(defaultAppearanceCatalog, {
      catalogId: 'first_playable_appearance',
      slotSelections: {
        body: 'missing_body',
        feathers: appearanceOptionIds.feathersSpeckled,
        accessory: appearanceOptionIds.accessoryTinyBeret,
      },
      unlockedOptionIds: [],
    });

    expect(normalized.slotSelections).toEqual({
      body: appearanceOptionIds.bodyDefaultGray,
      feathers: appearanceOptionIds.feathersSpeckled,
      accessory: appearanceOptionIds.accessoryNone,
    });
  });

  it('renders the Tiny Beret when the accessory is unlocked', () => {
    const style = resolveAppearanceRenderStyle(
      defaultAppearanceCatalog,
      {
        catalogId: 'first_playable_appearance',
        slotSelections: {
          body: appearanceOptionIds.bodyBlueGray,
          feathers: appearanceOptionIds.feathersSpeckled,
          accessory: appearanceOptionIds.accessoryTinyBeret,
        },
        unlockedOptionIds: [CRUMB_COURIER_REWARD_ID],
      },
      defaultVisualTheme.player,
    );

    expect(style.bodyColor).toBe(0x728aa0);
    expect(style.wingColor).toBe(0x566171);
    expect(style.showBeretAccessory).toBe(true);
  });

  it('reports broken catalog references before use', () => {
    const malformed = {
      ...defaultAppearanceCatalog,
      slots: [
        {
          ...defaultAppearanceCatalog.slots[0],
          defaultOptionId: 'missing_option',
        },
      ],
      options: [
        {
          ...defaultAppearanceCatalog.options[0],
          slotId: 'missing_slot',
        },
      ],
    } satisfies AppearanceCatalog;

    expect(validateAppearanceCatalog(malformed).errors).toEqual(
      expect.arrayContaining([
        "Appearance option 'default_gray' references missing slot 'missing_slot'.",
        "Appearance slot 'body' references missing default option 'missing_option'.",
      ]),
    );
  });
});

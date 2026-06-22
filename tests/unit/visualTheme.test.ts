import { describe, expect, it } from 'vitest';
import {
  DEFAULT_VISUAL_THEME_ID,
  defaultVisualThemeManifest,
} from '../../src/themes/defaultVisualTheme';
import {
  hexColorToNumber,
  loadVisualTheme,
  validateVisualThemeManifest,
  type VisualThemeManifest,
} from '../../src/themes/visualTheme';

describe('visual theme manifests', () => {
  it('loads the default visual theme manifest into Phaser-friendly colors', () => {
    const theme = loadVisualTheme(defaultVisualThemeManifest);

    expect(theme.id).toBe(DEFAULT_VISUAL_THEME_ID);
    expect(theme.scene.streetColor).toBe(hexColorToNumber('#6f7480'));
    expect(theme.uiSkin.colors.panelText).toBe('#fff8e8');
    expect(theme.sprites[0]?.source.path).toBe('sprites/pigeon-primitive.png');
  });

  it('validates the committed default visual theme manifest', () => {
    expect(validateVisualThemeManifest(defaultVisualThemeManifest)).toEqual({
      ok: true,
      errors: [],
    });
  });

  it('rejects unsafe asset paths and invalid colors', () => {
    const malformed = {
      ...defaultVisualThemeManifest,
      assetRoot: '../outside',
      scene: {
        ...defaultVisualThemeManifest.scene,
        streetColor: 'blue',
      },
      sprites: [
        {
          ...defaultVisualThemeManifest.sprites[0],
          source: {
            path: '/absolute.png',
          },
        },
      ],
    } satisfies VisualThemeManifest;

    expect(validateVisualThemeManifest(malformed).errors).toEqual(
      expect.arrayContaining([
        `Visual theme '${DEFAULT_VISUAL_THEME_ID}' has an unsafe asset root.`,
        'scene.streetColor must be a hex color.',
        "Visual sprite 'pigeon_primitive' has an unsafe source path.",
      ]),
    );
    expect(() => loadVisualTheme(malformed)).toThrow(
      `Invalid visual theme '${DEFAULT_VISUAL_THEME_ID}'`,
    );
  });
});

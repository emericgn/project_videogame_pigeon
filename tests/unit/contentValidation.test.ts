import { describe, expect, it } from 'vitest';
import { defaultAudioThemeManifest } from '../../src/audio/defaultAudioTheme';
import {
  firstPlayablePack,
  type ContentPackData,
} from '../../src/content/firstPlayableContent';
import {
  collectAudioThemeAssetPaths,
  collectVisualThemeAssetPaths,
  validateContentBundle,
} from '../../src/runtime/contentValidation';
import { defaultVisualThemeManifest } from '../../src/themes/defaultVisualTheme';

describe('content bundle validation', () => {
  it('accepts the committed first playable bundle when declared assets exist', () => {
    expect(
      validateContentBundle({
        contentPacks: [firstPlayablePack],
        visualThemes: [defaultVisualThemeManifest],
        audioThemes: [defaultAudioThemeManifest],
        availableAssetPaths: availableDefaultAssetPaths(),
      }),
    ).toEqual({
      ok: true,
      errors: [],
    });
  });

  it('reports malformed content packs with pack context', () => {
    const malformedPack = {
      ...firstPlayablePack,
      start: {
        ...firstPlayablePack.start,
        zoneId: 'missing_zone',
      },
    } satisfies ContentPackData;

    expect(
      validateContentBundle({
        contentPacks: [malformedPack],
        visualThemes: [defaultVisualThemeManifest],
        audioThemes: [defaultAudioThemeManifest],
        availableAssetPaths: availableDefaultAssetPaths(),
      }).errors,
    ).toContain(
      "Content pack 'first_playable': Start zone 'missing_zone' does not exist.",
    );
  });

  it('reports missing visual and audio assets by manifest path', () => {
    const availableAssets = new Set(availableDefaultAssetPaths());
    availableAssets.delete(
      'assets/processed/props/bois-de-vincennes-forest-tree-1.png',
    );
    availableAssets.delete(
      'assets/processed/props/bois-de-vincennes-forest-leaves-32x32-sheet.png',
    );
    availableAssets.delete('audio/paris-cafe-noop/sfx/chalk-pickup.ogg');

    expect(
      validateContentBundle({
        contentPacks: [firstPlayablePack],
        visualThemes: [defaultVisualThemeManifest],
        audioThemes: [defaultAudioThemeManifest],
        availableAssetPaths: availableAssets,
      }).errors,
    ).toEqual(
      expect.arrayContaining([
        "Visual theme 'paris_paper_cutout' missing asset 'assets/processed/props/bois-de-vincennes-forest-tree-1.png'.",
        "Visual theme 'paris_paper_cutout' missing asset 'assets/processed/props/bois-de-vincennes-forest-leaves-32x32-sheet.png'.",
        "Audio theme 'paris_cafe_noop_audio' missing asset 'audio/paris-cafe-noop/sfx/chalk-pickup.ogg'.",
      ]),
    );
  });
});

function availableDefaultAssetPaths(): Set<string> {
  return new Set([
    ...collectVisualThemeAssetPaths(defaultVisualThemeManifest),
    ...collectAudioThemeAssetPaths(defaultAudioThemeManifest),
  ]);
}

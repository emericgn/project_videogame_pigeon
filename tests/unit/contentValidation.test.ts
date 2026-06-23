import { describe, expect, it } from 'vitest';
import {
  audioEventIds,
  defaultAudioThemeManifest,
} from '../../src/audio/defaultAudioTheme';
import {
  firstPlayablePack,
  type ContentPackData,
} from '../../src/content/firstPlayableContent';
import {
  collectAudioThemeAssetPaths,
  collectContentPackPlayCueEventIds,
  collectVisualThemeAssetPaths,
  validateContentBundle,
} from '../../src/runtime/contentValidation';
import { defaultVisualThemeManifest } from '../../src/themes/defaultVisualTheme';
import type { VisualThemeManifest } from '../../src/themes/visualTheme';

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

  it('reports malformed ambient actors with pack context', () => {
    const malformedPack = {
      ...firstPlayablePack,
      ambientActors: [
        {
          id: 'ambient_missing_zone',
          zoneId: 'missing_zone',
          position: {
            x: 120,
            y: 120,
          },
          animationId: 'idle',
        },
      ],
    } satisfies ContentPackData;

    expect(
      validateContentBundle({
        contentPacks: [malformedPack],
        visualThemes: [defaultVisualThemeManifest],
        audioThemes: [defaultAudioThemeManifest],
        availableAssetPaths: availableDefaultAssetPaths(),
      }).errors,
    ).toContain(
      "Content pack 'first_playable': Ambient actor 'ambient_missing_zone' references missing zone 'missing_zone'.",
    );
  });

  it('reports visual theme ambient actor targets missing from content packs', () => {
    const malformedTheme = {
      ...defaultVisualThemeManifest,
      worldSprites: [
        ...(defaultVisualThemeManifest.worldSprites ?? []),
        {
          id: 'ambient-missing-actor-visual',
          assetId: 'craftpix-tiny-hero-walk-dust-sheet',
          target: {
            kind: 'ambientActor',
            id: 'ambient_missing_actor',
          },
          position: {
            x: 0,
            y: 0,
          },
          animation: {
            frames: [0, 1],
            frameRate: 4,
            reducedMotionFrame: 0,
          },
        },
      ],
    } satisfies VisualThemeManifest;

    expect(
      validateContentBundle({
        contentPacks: [firstPlayablePack],
        visualThemes: [malformedTheme],
        audioThemes: [defaultAudioThemeManifest],
        availableAssetPaths: availableDefaultAssetPaths(),
      }).errors,
    ).toContain(
      "Visual theme 'paris_paper_cutout' world sprite 'ambient-missing-actor-visual' targets missing ambient actor 'ambient_missing_actor'.",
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

  it('reports authored play-cue ids missing from supporting audio themes', () => {
    const audioThemeMissingQuestCue = {
      ...defaultAudioThemeManifest,
      eventMappings: defaultAudioThemeManifest.eventMappings.filter(
        (mapping) => mapping.eventId !== audioEventIds.boisBassHeardFromParkGate,
      ),
    };

    expect(collectContentPackPlayCueEventIds(firstPlayablePack)).toContain(
      audioEventIds.boisBassHeardFromParkGate,
    );
    expect(
      validateContentBundle({
        contentPacks: [firstPlayablePack],
        visualThemes: [defaultVisualThemeManifest],
        audioThemes: [audioThemeMissingQuestCue],
        availableAssetPaths: availableDefaultAssetPaths(),
      }).errors,
    ).toContain(
      "Audio theme 'paris_cafe_noop_audio' supporting content pack 'first_playable' is missing event mapping for authored play-cue 'cue_bois_bass_heard_from_park_gate'.",
    );
  });
});

function availableDefaultAssetPaths(): Set<string> {
  return new Set([
    ...collectVisualThemeAssetPaths(defaultVisualThemeManifest),
    ...collectAudioThemeAssetPaths(defaultAudioThemeManifest),
  ]);
}

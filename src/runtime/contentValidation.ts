import {
  validateContentPack,
  type ContentPackData,
} from '../content/firstPlayableContent';
import {
  validateAudioThemeManifest,
  type AudioThemeManifest,
} from '../audio/audioTheme';
import {
  validateVisualThemeManifest,
  type VisualThemeManifest,
} from '../themes/visualTheme';

export interface ContentBundleValidationInput {
  readonly contentPacks: readonly ContentPackData[];
  readonly visualThemes: readonly VisualThemeManifest[];
  readonly audioThemes: readonly AudioThemeManifest[];
  readonly availableAssetPaths: ReadonlySet<string>;
}

export interface ContentBundleValidationResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

export function validateContentBundle(
  input: ContentBundleValidationInput,
): ContentBundleValidationResult {
  const errors: string[] = [];

  for (const pack of input.contentPacks) {
    errors.push(
      ...validateContentPack(pack).errors.map(
        (error) => `Content pack '${pack.id}': ${error}`,
      ),
    );
  }

  for (const visualTheme of input.visualThemes) {
    errors.push(
      ...validateVisualThemeManifest(visualTheme).errors.map(
        (error) => `Visual theme '${visualTheme.id}': ${error}`,
      ),
    );
    errors.push(
      ...validateThemeSupport(
        'Visual theme',
        visualTheme.id,
        visualTheme.supportedContentPackIds,
        input.contentPacks,
      ),
    );
    errors.push(
      ...validateVisualThemeAmbientActorTargets(
        visualTheme,
        input.contentPacks,
      ),
    );
    errors.push(
      ...collectVisualThemeAssetPaths(visualTheme)
        .filter((path) => !input.availableAssetPaths.has(path))
        .map((path) => `Visual theme '${visualTheme.id}' missing asset '${path}'.`),
    );
  }

  for (const audioTheme of input.audioThemes) {
    errors.push(
      ...validateAudioThemeManifest(audioTheme).errors.map(
        (error) => `Audio theme '${audioTheme.id}': ${error}`,
      ),
    );
    errors.push(
      ...validateThemeSupport(
        'Audio theme',
        audioTheme.id,
        audioTheme.supportedContentPackIds,
        input.contentPacks,
      ),
    );
    errors.push(
      ...collectAudioThemeAssetPaths(audioTheme)
        .filter((path) => !input.availableAssetPaths.has(path))
        .map((path) => `Audio theme '${audioTheme.id}' missing asset '${path}'.`),
    );
  }

  errors.push(
    ...validateAuthoredPlayCueMappings(input.contentPacks, input.audioThemes),
  );

  return {
    ok: errors.length === 0,
    errors,
  };
}

export function collectVisualThemeAssetPaths(
  visualTheme: VisualThemeManifest,
): readonly string[] {
  return visualTheme.sprites.map((sprite) =>
    joinAssetPath(visualTheme.assetRoot, sprite.source.path),
  );
}

export function collectAudioThemeAssetPaths(
  audioTheme: AudioThemeManifest,
): readonly string[] {
  return audioTheme.cues.flatMap((cue) =>
    cue.sources.map((source) => joinAssetPath(audioTheme.assetRoot, source.path)),
  );
}

export function collectContentPackPlayCueEventIds(
  contentPack: ContentPackData,
): readonly string[] {
  const eventIds = new Set<string>();

  for (const quest of contentPack.quests) {
    if (!('kind' in quest) || quest.kind !== 'generic') {
      continue;
    }

    for (const transition of quest.transitions) {
      for (const effect of transition.effects ?? []) {
        if (
          effect.type === 'emit_content_effect' &&
          effect.contentEffect.type === 'play-cue' &&
          effect.contentEffect.id
        ) {
          eventIds.add(effect.contentEffect.id);
        }
      }
    }
  }

  return Array.from(eventIds).sort();
}

function validateThemeSupport(
  label: 'Visual theme' | 'Audio theme',
  themeId: string,
  supportedContentPackIds: readonly string[],
  contentPacks: readonly ContentPackData[],
): readonly string[] {
  const contentPackIds = new Set(contentPacks.map((pack) => pack.id));

  return supportedContentPackIds
    .filter((contentPackId) => !contentPackIds.has(contentPackId))
    .map(
      (contentPackId) =>
        `${label} '${themeId}' supports missing content pack '${contentPackId}'.`,
    );
}

function validateVisualThemeAmbientActorTargets(
  visualTheme: VisualThemeManifest,
  contentPacks: readonly ContentPackData[],
): readonly string[] {
  const supportingContentPacks = contentPacks.filter((contentPack) =>
    visualTheme.supportedContentPackIds.includes(contentPack.id),
  );
  const ambientActorIds = new Set(
    supportingContentPacks.flatMap((contentPack) =>
      (contentPack.ambientActors ?? []).map((actor) => actor.id),
    ),
  );

  return (visualTheme.worldSprites ?? [])
    .filter((worldSprite) => worldSprite.target.kind === 'ambientActor')
    .filter((worldSprite) => !ambientActorIds.has(worldSprite.target.id))
    .map(
      (worldSprite) =>
        `Visual theme '${visualTheme.id}' world sprite '${worldSprite.id}' targets missing ambient actor '${worldSprite.target.id}'.`,
    );
}

function validateAuthoredPlayCueMappings(
  contentPacks: readonly ContentPackData[],
  audioThemes: readonly AudioThemeManifest[],
): readonly string[] {
  const errors: string[] = [];

  for (const contentPack of contentPacks) {
    const playCueEventIds = collectContentPackPlayCueEventIds(contentPack);

    if (playCueEventIds.length === 0) {
      continue;
    }

    const supportingAudioThemes = audioThemes.filter((audioTheme) =>
      audioTheme.supportedContentPackIds.includes(contentPack.id),
    );

    if (supportingAudioThemes.length === 0) {
      for (const eventId of playCueEventIds) {
        errors.push(
          `Content pack '${contentPack.id}' authors play-cue '${eventId}' but no audio theme in the bundle supports this content pack.`,
        );
      }
      continue;
    }

    for (const audioTheme of supportingAudioThemes) {
      const mappedEventIds = new Set(
        audioTheme.eventMappings.map((mapping) => mapping.eventId),
      );

      for (const eventId of playCueEventIds) {
        if (!mappedEventIds.has(eventId)) {
          errors.push(
            `Audio theme '${audioTheme.id}' supporting content pack '${contentPack.id}' is missing event mapping for authored play-cue '${eventId}'.`,
          );
        }
      }
    }
  }

  return errors;
}

function joinAssetPath(root: string, path: string): string {
  return `${root.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

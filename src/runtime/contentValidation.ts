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

function joinAssetPath(root: string, path: string): string {
  return `${root.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

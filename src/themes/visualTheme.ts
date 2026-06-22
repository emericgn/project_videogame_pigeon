export interface VisualThemeManifest {
  readonly schemaVersion: '0.1.0';
  readonly kind: 'visual-theme';
  readonly id: string;
  readonly version: string;
  readonly displayName: string;
  readonly assetRoot: string;
  readonly supportedContentPackIds: readonly string[];
  readonly palette: Readonly<Record<string, string>>;
  readonly uiSkin: {
    readonly fontFamilies: {
      readonly body: string;
      readonly heading: string;
      readonly dialogue: string;
    };
    readonly colors: Readonly<Record<string, string>>;
    readonly borderRadius: number;
  };
  readonly sprites: readonly VisualSpriteManifest[];
  readonly scene: {
    readonly backgroundColor: string;
    readonly groundColor: string;
    readonly streetColor: string;
    readonly streetEdgeColor: string;
    readonly grassColor: string;
    readonly interactionRingColor: string;
  };
  readonly player: {
    readonly shadowColor: string;
    readonly bodyColor: string;
    readonly headColor: string;
    readonly wingColor: string;
    readonly wingHopColor: string;
    readonly beakColor: string;
    readonly eyeColor: string;
    readonly legColor: string;
    readonly beretColor: string;
  };
}

export interface VisualSpriteManifest {
  readonly id: string;
  readonly source: {
    readonly path: string;
    readonly mimeType?: string;
  };
  readonly size: {
    readonly width: number;
    readonly height: number;
  };
}

export interface VisualTheme {
  readonly id: string;
  readonly version: string;
  readonly displayName: string;
  readonly assetRoot: string;
  readonly supportedContentPackIds: readonly string[];
  readonly palette: Readonly<Record<string, string>>;
  readonly uiSkin: VisualThemeManifest['uiSkin'];
  readonly sprites: readonly VisualSpriteManifest[];
  readonly scene: PhaserSceneTheme;
  readonly player: PlayerPrimitiveTheme;
}

export interface PhaserSceneTheme {
  readonly backgroundColor: string;
  readonly groundColor: number;
  readonly streetColor: number;
  readonly streetEdgeColor: number;
  readonly grassColor: number;
  readonly interactionRingColor: number;
}

export interface PlayerPrimitiveTheme {
  readonly shadowColor: number;
  readonly bodyColor: number;
  readonly headColor: number;
  readonly wingColor: number;
  readonly wingHopColor: number;
  readonly beakColor: number;
  readonly eyeColor: number;
  readonly legColor: number;
  readonly beretColor: number;
}

export interface VisualThemeValidationResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

const requiredSceneTokens: readonly (keyof VisualThemeManifest['scene'])[] = [
  'backgroundColor',
  'groundColor',
  'streetColor',
  'streetEdgeColor',
  'grassColor',
  'interactionRingColor',
];
const requiredPlayerTokens: readonly (keyof VisualThemeManifest['player'])[] = [
  'shadowColor',
  'bodyColor',
  'headColor',
  'wingColor',
  'wingHopColor',
  'beakColor',
  'eyeColor',
  'legColor',
  'beretColor',
];
const resourceIdPattern = /^[a-z][a-z0-9]*(?:[._/-][a-z0-9]+)*$/;
const assetPathPattern =
  /^(?!\/)(?!.*\.\.)[A-Za-z0-9][A-Za-z0-9._~!$&'()*+,;=:@%/-]*$/;
const hexColorPattern = /^#(?:[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;

export function validateVisualThemeManifest(
  manifest: VisualThemeManifest,
): VisualThemeValidationResult {
  const errors: string[] = [];

  if (!resourceIdPattern.test(manifest.id)) {
    errors.push(`Visual theme id '${manifest.id}' is not a valid resource id.`);
  }

  if (!assetPathPattern.test(manifest.assetRoot)) {
    errors.push(`Visual theme '${manifest.id}' has an unsafe asset root.`);
  }

  for (const token of requiredSceneTokens) {
    validateHexColor(errors, `scene.${token}`, manifest.scene[token]);
  }

  for (const token of requiredPlayerTokens) {
    validateHexColor(errors, `player.${token}`, manifest.player[token]);
  }

  for (const [token, color] of Object.entries(manifest.palette)) {
    validateHexColor(errors, `palette.${token}`, color);
  }

  for (const [token, color] of Object.entries(manifest.uiSkin.colors)) {
    validateHexColor(errors, `uiSkin.colors.${token}`, color);
  }

  const spriteIds = new Set<string>();
  for (const sprite of manifest.sprites) {
    if (spriteIds.has(sprite.id)) {
      errors.push(`Duplicate visual sprite id '${sprite.id}'.`);
    }
    spriteIds.add(sprite.id);

    if (!assetPathPattern.test(sprite.source.path)) {
      errors.push(`Visual sprite '${sprite.id}' has an unsafe source path.`);
    }

    if (sprite.size.width <= 0 || sprite.size.height <= 0) {
      errors.push(`Visual sprite '${sprite.id}' must have positive dimensions.`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

export function loadVisualTheme(manifest: VisualThemeManifest): VisualTheme {
  const validation = validateVisualThemeManifest(manifest);

  if (!validation.ok) {
    throw new Error(
      `Invalid visual theme '${manifest.id}': ${validation.errors.join(' ')}`,
    );
  }

  return {
    id: manifest.id,
    version: manifest.version,
    displayName: manifest.displayName,
    assetRoot: manifest.assetRoot,
    supportedContentPackIds: manifest.supportedContentPackIds,
    palette: manifest.palette,
    uiSkin: manifest.uiSkin,
    sprites: manifest.sprites,
    scene: {
      backgroundColor: manifest.scene.backgroundColor,
      groundColor: hexColorToNumber(manifest.scene.groundColor),
      streetColor: hexColorToNumber(manifest.scene.streetColor),
      streetEdgeColor: hexColorToNumber(manifest.scene.streetEdgeColor),
      grassColor: hexColorToNumber(manifest.scene.grassColor),
      interactionRingColor: hexColorToNumber(
        manifest.scene.interactionRingColor,
      ),
    },
    player: {
      shadowColor: hexColorToNumber(manifest.player.shadowColor),
      bodyColor: hexColorToNumber(manifest.player.bodyColor),
      headColor: hexColorToNumber(manifest.player.headColor),
      wingColor: hexColorToNumber(manifest.player.wingColor),
      wingHopColor: hexColorToNumber(manifest.player.wingHopColor),
      beakColor: hexColorToNumber(manifest.player.beakColor),
      eyeColor: hexColorToNumber(manifest.player.eyeColor),
      legColor: hexColorToNumber(manifest.player.legColor),
      beretColor: hexColorToNumber(manifest.player.beretColor),
    },
  };
}

export function hexColorToNumber(color: string): number {
  return Number.parseInt(color.replace('#', '').slice(0, 6), 16);
}

function validateHexColor(
  errors: string[],
  label: string,
  value: string,
): void {
  if (!hexColorPattern.test(value)) {
    errors.push(`${label} must be a hex color.`);
  }
}

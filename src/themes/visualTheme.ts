export const visualZoneKinds = [
  'city',
  'metro',
  'restaurant',
  'nature',
] as const;
export const visualAssetBudgetGroups = [
  'shared',
  'city',
  'metro',
  'nature',
  'interiors',
  'ui',
] as const;
export const visualAssetLoadPhases = [
  'startup',
  'zone-entry',
  'transition-prefetch',
] as const;

export interface VisualThemeManifest {
  readonly schemaVersion: '0.1.0';
  readonly kind: 'visual-theme';
  readonly id: string;
  readonly version: string;
  readonly displayName: string;
  readonly assetRoot: string;
  readonly atlases?: readonly VisualThemeAtlasManifest[];
  readonly assetPacks?: readonly VisualThemeAssetPackManifest[];
  readonly supportedContentPackIds: readonly string[];
  readonly palette: Readonly<Record<string, string>>;
  readonly uiSkin: VisualThemeUiSkinManifest;
  readonly uiAssetSets?: readonly VisualThemeUiAssetSetManifest[];
  readonly sprites: readonly VisualSpriteManifest[];
  readonly worldSprites?: readonly VisualWorldSpriteManifest[];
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
  readonly pixelArt: PixelArtDirectionManifest;
}

export type VisualZoneKind = (typeof visualZoneKinds)[number];
export type VisualAssetBudgetGroup =
  (typeof visualAssetBudgetGroups)[number];
export type VisualAssetLoadPhase = (typeof visualAssetLoadPhases)[number];

export interface VisualThemeVector2 {
  readonly x: number;
  readonly y: number;
}

export interface VisualThemeUiSkinManifest {
  readonly fontFamilies: {
    readonly body: string;
    readonly heading: string;
    readonly dialogue: string;
  };
  readonly colors: Readonly<Record<string, string>>;
  readonly borderRadius: number;
  readonly borderWidth: number;
  readonly panelPadding: number;
  readonly pixelCornerSize: number;
  readonly shadowOffset: VisualThemeVector2;
}

export interface VisualThemeUiAssetSetManifest {
  readonly id: string;
  readonly spriteIds: readonly string[];
}

export interface VisualThemeAtlasManifest {
  readonly id: string;
  readonly groupId: string;
  readonly source: {
    readonly imagePath: string;
    readonly metadataPath: string;
    readonly imageRuntimeUrl?: string;
    readonly metadataRuntimeUrl?: string;
  };
}

export interface VisualThemeAssetPackManifest {
  readonly id: string;
  readonly budgetGroup: VisualAssetBudgetGroup;
  readonly loadPhase: VisualAssetLoadPhase;
  readonly spriteIds?: readonly string[];
  readonly atlasIds?: readonly string[];
  readonly zoneIds?: readonly string[];
  readonly zoneKinds?: readonly VisualZoneKind[];
  readonly optional?: boolean;
  readonly fallback?: {
    readonly kind: 'placeholder' | 'skip';
    readonly reason: string;
  };
}

export interface VisualThemeRuntimeAtlasUrls {
  readonly imageRuntimeUrl: string;
  readonly metadataRuntimeUrl: string;
}

export interface VisualThemeRuntimeAssetPack {
  readonly id: string;
  readonly sprites?: Readonly<Record<string, string>>;
  readonly atlases?: Readonly<Record<string, VisualThemeRuntimeAtlasUrls>>;
}

export type VisualThemeAssetPackLoader =
  () => Promise<VisualThemeRuntimeAssetPack>;

export type VisualThemeAssetPackLoaderMap = Readonly<
  Record<string, VisualThemeAssetPackLoader>
>;

export interface PixelArtDirectionManifest {
  readonly pixelGrid: {
    readonly virtualPixelSize: number;
    readonly tileSize: number;
    readonly snapToGrid: boolean;
  };
  readonly outline: {
    readonly color: string;
    readonly highlightColor: string;
    readonly width: number;
    readonly interactiveWidth: number;
  };
  readonly shadow: {
    readonly color: string;
    readonly alpha: number;
    readonly offsetX: number;
    readonly offsetY: number;
    readonly scale: number;
  };
  readonly zones: Readonly<Record<VisualZoneKind, PixelArtZoneDirectionManifest>>;
}

export interface PixelArtZoneDirectionManifest {
  readonly palette: PixelArtZonePaletteManifest;
  readonly detail: PixelArtZoneDetailTokens;
}

export interface PixelArtZonePaletteManifest {
  readonly background: string;
  readonly ground: string;
  readonly midtone: string;
  readonly shadow: string;
  readonly highlight: string;
  readonly accent: string;
}

export interface PixelArtZoneDetailTokens {
  readonly backgroundLayerCount: number;
  readonly propDensity: number;
  readonly textureDensity: number;
  readonly atmosphericDepth: number;
  readonly foregroundContrast: number;
}

export interface VisualSpriteManifest {
  readonly id: string;
  readonly atlas?: {
    readonly atlasId: string;
    readonly frameKey: string;
  };
  readonly source: {
    readonly path: string;
    readonly mimeType?: string;
    readonly runtimeUrl?: string;
  };
  readonly size: {
    readonly width: number;
    readonly height: number;
  };
  readonly frameSize?: {
    readonly width: number;
    readonly height: number;
  };
  readonly approval?: VisualAssetApprovalManifest;
}

export interface VisualAssetApprovalManifest {
  readonly approvedForProjectUse: boolean;
  readonly approvedForCommercialUse: boolean;
}

export type VisualWorldSpriteFrame = number | string;

export interface VisualWorldSpriteAnimationManifest {
  readonly frames: readonly VisualWorldSpriteFrame[];
  readonly frameRate: number;
  readonly reducedMotionFrame?: VisualWorldSpriteFrame;
  readonly phaseOffsetMs?: number;
}

export interface VisualWorldSpriteManifest {
  readonly id: string;
  readonly assetId: string;
  readonly target: {
    readonly kind: 'zone' | 'interactable' | 'ambientActor';
    readonly id: string;
  };
  readonly position: VisualThemeVector2;
  readonly origin?: VisualThemeVector2;
  readonly scale?: number;
  readonly alpha?: number;
  readonly depthOffset?: number;
  readonly frame?: VisualWorldSpriteFrame;
  readonly animation?: VisualWorldSpriteAnimationManifest;
}

export interface VisualWorldSpriteAnimationFrameState {
  readonly frame: VisualWorldSpriteFrame;
  readonly frameIndex: number;
  readonly reducedMotion: boolean;
}

export interface VisualTheme {
  readonly id: string;
  readonly version: string;
  readonly displayName: string;
  readonly assetRoot: string;
  readonly atlases: readonly VisualThemeAtlasManifest[];
  readonly assetPacks: readonly VisualThemeAssetPackManifest[];
  readonly supportedContentPackIds: readonly string[];
  readonly palette: Readonly<Record<string, string>>;
  readonly uiSkin: VisualThemeUiSkinManifest;
  readonly uiAssetSets: readonly VisualThemeUiAssetSetManifest[];
  readonly sprites: readonly VisualSpriteManifest[];
  readonly worldSprites: readonly VisualWorldSpriteManifest[];
  readonly scene: PhaserSceneTheme;
  readonly player: PlayerPrimitiveTheme;
  readonly pixelArt: PixelArtDirection;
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

export interface PixelArtDirection {
  readonly pixelGrid: PixelArtDirectionManifest['pixelGrid'];
  readonly outline: {
    readonly color: number;
    readonly highlightColor: number;
    readonly width: number;
    readonly interactiveWidth: number;
  };
  readonly shadow: {
    readonly color: number;
    readonly alpha: number;
    readonly offsetX: number;
    readonly offsetY: number;
    readonly scale: number;
  };
  readonly zones: Readonly<Record<VisualZoneKind, PixelArtZoneDirection>>;
}

export interface PixelArtZoneDirection {
  readonly palette: PixelArtZonePalette;
  readonly detail: PixelArtZoneDetailTokens;
}

export interface PixelArtZonePalette {
  readonly background: number;
  readonly ground: number;
  readonly midtone: number;
  readonly shadow: number;
  readonly highlight: number;
  readonly accent: number;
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
const requiredUiSkinColorTokens = [
  'panelBorder',
  'panelShadow',
  'panelHighlight',
  'slotFill',
  'slotActive',
  'disabledText',
] as const;
const requiredPixelArtZonePaletteTokens: readonly (keyof PixelArtZonePaletteManifest)[] =
  [
    'background',
    'ground',
    'midtone',
    'shadow',
    'highlight',
    'accent',
  ];
const resourceIdPattern = /^[a-z][a-z0-9]*(?:[._/-][a-z0-9]+)*$/;
const contentIdPattern = /^[a-z][a-z0-9]*(?:[._/-][a-z0-9]+)*$/;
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
  for (const token of requiredUiSkinColorTokens) {
    if (!(token in manifest.uiSkin.colors)) {
      validateHexColor(errors, `uiSkin.colors.${token}`, undefined);
    }
  }
  validateNonNegativeNumber(
    errors,
    'uiSkin.borderRadius',
    manifest.uiSkin.borderRadius,
  );
  validateNonNegativeNumber(
    errors,
    'uiSkin.borderWidth',
    manifest.uiSkin.borderWidth,
  );
  validateNonNegativeNumber(
    errors,
    'uiSkin.panelPadding',
    manifest.uiSkin.panelPadding,
  );
  validateNonNegativeNumber(
    errors,
    'uiSkin.pixelCornerSize',
    manifest.uiSkin.pixelCornerSize,
  );
  validateNonNegativeNumber(
    errors,
    'uiSkin.shadowOffset.x',
    manifest.uiSkin.shadowOffset.x,
  );
  validateNonNegativeNumber(
    errors,
    'uiSkin.shadowOffset.y',
    manifest.uiSkin.shadowOffset.y,
  );

  const atlasIds = new Set<string>();
  for (const atlas of manifest.atlases ?? []) {
    if (!resourceIdPattern.test(atlas.id)) {
      errors.push(`Visual atlas id '${atlas.id}' is not a valid resource id.`);
    }

    if (atlasIds.has(atlas.id)) {
      errors.push(`Duplicate visual atlas id '${atlas.id}'.`);
    }
    atlasIds.add(atlas.id);

    if (!resourceIdPattern.test(atlas.groupId)) {
      errors.push(
        `Visual atlas '${atlas.id}' group id '${atlas.groupId}' is not a valid resource id.`,
      );
    }

    if (!assetPathPattern.test(atlas.source.imagePath)) {
      errors.push(`Visual atlas '${atlas.id}' has an unsafe image path.`);
    }

    if (!assetPathPattern.test(atlas.source.metadataPath)) {
      errors.push(`Visual atlas '${atlas.id}' has an unsafe metadata path.`);
    }
  }

  validatePositiveNumber(
    errors,
    'pixelArt.pixelGrid.virtualPixelSize',
    manifest.pixelArt.pixelGrid.virtualPixelSize,
  );
  validatePositiveNumber(
    errors,
    'pixelArt.pixelGrid.tileSize',
    manifest.pixelArt.pixelGrid.tileSize,
  );
  validateHexColor(
    errors,
    'pixelArt.outline.color',
    manifest.pixelArt.outline.color,
  );
  validateHexColor(
    errors,
    'pixelArt.outline.highlightColor',
    manifest.pixelArt.outline.highlightColor,
  );
  validateNonNegativeNumber(
    errors,
    'pixelArt.outline.width',
    manifest.pixelArt.outline.width,
  );
  validateNonNegativeNumber(
    errors,
    'pixelArt.outline.interactiveWidth',
    manifest.pixelArt.outline.interactiveWidth,
  );
  validateHexColor(
    errors,
    'pixelArt.shadow.color',
    manifest.pixelArt.shadow.color,
  );
  validatePercentage(
    errors,
    'pixelArt.shadow.alpha',
    manifest.pixelArt.shadow.alpha,
  );
  validateNonNegativeNumber(
    errors,
    'pixelArt.shadow.offsetX',
    manifest.pixelArt.shadow.offsetX,
  );
  validateNonNegativeNumber(
    errors,
    'pixelArt.shadow.offsetY',
    manifest.pixelArt.shadow.offsetY,
  );
  validatePositiveNumber(
    errors,
    'pixelArt.shadow.scale',
    manifest.pixelArt.shadow.scale,
  );

  for (const zoneKind of visualZoneKinds) {
    const zone = manifest.pixelArt.zones[zoneKind];

    for (const token of requiredPixelArtZonePaletteTokens) {
      validateHexColor(
        errors,
        `pixelArt.zones.${zoneKind}.palette.${token}`,
        zone.palette[token],
      );
    }

    validateInteger(
      errors,
      `pixelArt.zones.${zoneKind}.detail.backgroundLayerCount`,
      zone.detail.backgroundLayerCount,
    );
    validateNonNegativeNumber(
      errors,
      `pixelArt.zones.${zoneKind}.detail.backgroundLayerCount`,
      zone.detail.backgroundLayerCount,
    );
    validatePercentage(
      errors,
      `pixelArt.zones.${zoneKind}.detail.propDensity`,
      zone.detail.propDensity,
    );
    validatePercentage(
      errors,
      `pixelArt.zones.${zoneKind}.detail.textureDensity`,
      zone.detail.textureDensity,
    );
    validatePercentage(
      errors,
      `pixelArt.zones.${zoneKind}.detail.atmosphericDepth`,
      zone.detail.atmosphericDepth,
    );
    validatePercentage(
      errors,
      `pixelArt.zones.${zoneKind}.detail.foregroundContrast`,
      zone.detail.foregroundContrast,
    );
  }

  const spriteIds = new Set<string>();
  const spritesById = new Map<string, VisualSpriteManifest>();
  for (const sprite of manifest.sprites) {
    if (spriteIds.has(sprite.id)) {
      errors.push(`Duplicate visual sprite id '${sprite.id}'.`);
    }
    spriteIds.add(sprite.id);
    spritesById.set(sprite.id, sprite);

    if (!assetPathPattern.test(sprite.source.path)) {
      errors.push(`Visual sprite '${sprite.id}' has an unsafe source path.`);
    }

    if (sprite.atlas) {
      if (!atlasIds.has(sprite.atlas.atlasId)) {
        errors.push(
          `Visual sprite '${sprite.id}' references missing atlas '${sprite.atlas.atlasId}'.`,
        );
      }

      if (!resourceIdPattern.test(sprite.atlas.frameKey)) {
        errors.push(
          `Visual sprite '${sprite.id}' has invalid atlas frame key '${sprite.atlas.frameKey}'.`,
        );
      }
    }

    if (sprite.size.width <= 0 || sprite.size.height <= 0) {
      errors.push(`Visual sprite '${sprite.id}' must have positive dimensions.`);
    }

    if (sprite.frameSize) {
      validatePositiveNumber(
        errors,
        `sprites.${sprite.id}.frameSize.width`,
        sprite.frameSize.width,
      );
      validatePositiveNumber(
        errors,
        `sprites.${sprite.id}.frameSize.height`,
        sprite.frameSize.height,
      );
    }

    if (sprite.approval) {
      validateBoolean(
        errors,
        `sprites.${sprite.id}.approval.approvedForProjectUse`,
        sprite.approval.approvedForProjectUse,
      );
      validateBoolean(
        errors,
        `sprites.${sprite.id}.approval.approvedForCommercialUse`,
        sprite.approval.approvedForCommercialUse,
      );
    }
  }

  const worldSpriteIds = new Set<string>();
  for (const worldSprite of manifest.worldSprites ?? []) {
    if (!resourceIdPattern.test(worldSprite.id)) {
      errors.push(`Visual world sprite id '${worldSprite.id}' is not a valid resource id.`);
    }

    if (worldSpriteIds.has(worldSprite.id)) {
      errors.push(`Duplicate visual world sprite id '${worldSprite.id}'.`);
    }
    worldSpriteIds.add(worldSprite.id);

    if (!spriteIds.has(worldSprite.assetId)) {
      errors.push(
        `Visual world sprite '${worldSprite.id}' references missing sprite '${worldSprite.assetId}'.`,
      );
    }
    const worldSpriteAsset = spritesById.get(worldSprite.assetId);

    if (!contentIdPattern.test(worldSprite.target.id)) {
      errors.push(
        `Visual world sprite '${worldSprite.id}' has invalid target id '${worldSprite.target.id}'.`,
      );
    }

    validateFiniteNumber(
      errors,
      `worldSprites.${worldSprite.id}.position.x`,
      worldSprite.position.x,
    );
    validateFiniteNumber(
      errors,
      `worldSprites.${worldSprite.id}.position.y`,
      worldSprite.position.y,
    );

    if (worldSprite.origin) {
      validateFiniteNumber(
        errors,
        `worldSprites.${worldSprite.id}.origin.x`,
        worldSprite.origin.x,
      );
      validateFiniteNumber(
        errors,
        `worldSprites.${worldSprite.id}.origin.y`,
        worldSprite.origin.y,
      );
    }

    if (worldSprite.scale !== undefined) {
      validatePositiveNumber(
        errors,
        `worldSprites.${worldSprite.id}.scale`,
        worldSprite.scale,
      );
    }

    if (worldSprite.alpha !== undefined) {
      validatePercentage(
        errors,
        `worldSprites.${worldSprite.id}.alpha`,
        worldSprite.alpha,
      );
    }

    if (worldSprite.depthOffset !== undefined) {
      validateFiniteNumber(
        errors,
        `worldSprites.${worldSprite.id}.depthOffset`,
        worldSprite.depthOffset,
      );
    }

    if (worldSprite.frame !== undefined) {
      validateVisualWorldSpriteFrame(
        errors,
        `worldSprites.${worldSprite.id}.frame`,
        worldSprite.frame,
        worldSpriteAsset,
      );
    }

    if (worldSprite.animation) {
      validateVisualWorldSpriteAnimation(
        errors,
        `worldSprites.${worldSprite.id}.animation`,
        worldSprite.animation,
        worldSpriteAsset,
      );
    }
  }

  const uiAssetSetIds = new Set<string>();
  for (const uiAssetSet of manifest.uiAssetSets ?? []) {
    if (!resourceIdPattern.test(uiAssetSet.id)) {
      errors.push(
        `Visual UI asset set id '${uiAssetSet.id}' is not a valid resource id.`,
      );
    }

    if (uiAssetSetIds.has(uiAssetSet.id)) {
      errors.push(`Duplicate visual UI asset set id '${uiAssetSet.id}'.`);
    }
    uiAssetSetIds.add(uiAssetSet.id);

    if (uiAssetSet.spriteIds.length === 0) {
      errors.push(`Visual UI asset set '${uiAssetSet.id}' must include at least one sprite.`);
    }

    for (const spriteId of uiAssetSet.spriteIds) {
      if (!spriteIds.has(spriteId)) {
        errors.push(
          `Visual UI asset set '${uiAssetSet.id}' references missing sprite '${spriteId}'.`,
        );
      }
    }
  }

  validateVisualThemeAssetPacks({
    atlasIds,
    errors,
    manifest,
    spriteIds,
  });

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
    atlases: manifest.atlases ?? [],
    assetPacks: manifest.assetPacks ?? [],
    supportedContentPackIds: manifest.supportedContentPackIds,
    palette: manifest.palette,
    uiSkin: manifest.uiSkin,
    uiAssetSets: manifest.uiAssetSets ?? [],
    sprites: manifest.sprites,
    worldSprites: manifest.worldSprites ?? [],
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
    pixelArt: loadPixelArtDirection(manifest.pixelArt),
  };
}

export function hexColorToNumber(color: string): number {
  return Number.parseInt(color.replace('#', '').slice(0, 6), 16);
}

export function resolveVisualWorldSpriteAnimationFrame(
  animation: VisualWorldSpriteAnimationManifest,
  elapsedMs: number,
  reducedMotion: boolean,
): VisualWorldSpriteAnimationFrameState {
  if (animation.frames.length === 0) {
    throw new Error('Visual world sprite animation must include frames.');
  }

  if (reducedMotion) {
    const frame = animation.reducedMotionFrame ?? animation.frames[0];

    return {
      frame,
      frameIndex: getVisualWorldSpriteFrameIndex(animation.frames, frame),
      reducedMotion: true,
    };
  }

  const frameDurationMs = 1_000 / animation.frameRate;
  const phaseElapsedMs = Math.max(
    0,
    elapsedMs + (animation.phaseOffsetMs ?? 0),
  );
  const frameIndex =
    Math.floor(phaseElapsedMs / frameDurationMs) % animation.frames.length;

  return {
    frame: animation.frames[frameIndex],
    frameIndex,
    reducedMotion: false,
  };
}

function validateVisualThemeAssetPacks({
  atlasIds,
  errors,
  manifest,
  spriteIds,
}: {
  atlasIds: ReadonlySet<string>;
  errors: string[];
  manifest: VisualThemeManifest;
  spriteIds: ReadonlySet<string>;
}): void {
  const packs = manifest.assetPacks ?? [];

  if (packs.length === 0) {
    return;
  }

  const packIds = new Set<string>();
  const assignedAtlasIds = new Map<string, string>();
  const assignedSpriteIds = new Map<string, string>();

  for (const pack of packs) {
    if (!resourceIdPattern.test(pack.id)) {
      errors.push(`Visual asset pack id '${pack.id}' is not a valid resource id.`);
    }

    if (packIds.has(pack.id)) {
      errors.push(`Duplicate visual asset pack id '${pack.id}'.`);
    }
    packIds.add(pack.id);

    if (!isVisualAssetBudgetGroup(pack.budgetGroup)) {
      errors.push(
        `Visual asset pack '${pack.id}' has invalid budget group '${pack.budgetGroup}'.`,
      );
    }

    if (!isVisualAssetLoadPhase(pack.loadPhase)) {
      errors.push(
        `Visual asset pack '${pack.id}' has invalid load phase '${pack.loadPhase}'.`,
      );
    }

    if ((pack.spriteIds?.length ?? 0) + (pack.atlasIds?.length ?? 0) === 0) {
      errors.push(
        `Visual asset pack '${pack.id}' must reference at least one sprite or atlas.`,
      );
    }

    for (const spriteId of pack.spriteIds ?? []) {
      if (!spriteIds.has(spriteId)) {
        errors.push(
          `Visual asset pack '${pack.id}' references missing sprite '${spriteId}'.`,
        );
        continue;
      }

      const firstPackId = assignedSpriteIds.get(spriteId);
      if (firstPackId) {
        errors.push(
          `Visual sprite '${spriteId}' is assigned to asset packs '${firstPackId}' and '${pack.id}'.`,
        );
        continue;
      }

      assignedSpriteIds.set(spriteId, pack.id);
    }

    for (const atlasId of pack.atlasIds ?? []) {
      if (!atlasIds.has(atlasId)) {
        errors.push(
          `Visual asset pack '${pack.id}' references missing atlas '${atlasId}'.`,
        );
        continue;
      }

      const firstPackId = assignedAtlasIds.get(atlasId);
      if (firstPackId) {
        errors.push(
          `Visual atlas '${atlasId}' is assigned to asset packs '${firstPackId}' and '${pack.id}'.`,
        );
        continue;
      }

      assignedAtlasIds.set(atlasId, pack.id);
    }

    for (const zoneId of pack.zoneIds ?? []) {
      if (!contentIdPattern.test(zoneId)) {
        errors.push(
          `Visual asset pack '${pack.id}' has invalid zone id '${zoneId}'.`,
        );
      }
    }

    for (const zoneKind of pack.zoneKinds ?? []) {
      if (!isVisualZoneKind(zoneKind)) {
        errors.push(
          `Visual asset pack '${pack.id}' has invalid zone kind '${zoneKind}'.`,
        );
      }
    }

    if (pack.optional !== undefined) {
      validateBoolean(errors, `assetPacks.${pack.id}.optional`, pack.optional);
    }

    if (pack.fallback) {
      if (pack.fallback.kind !== 'placeholder' && pack.fallback.kind !== 'skip') {
        errors.push(
          `Visual asset pack '${pack.id}' has invalid fallback kind '${pack.fallback.kind}'.`,
        );
      }

      if (pack.fallback.reason.trim().length === 0) {
        errors.push(
          `Visual asset pack '${pack.id}' fallback reason must not be empty.`,
        );
      }
    }
  }

  for (const spriteId of spriteIds) {
    if (!assignedSpriteIds.has(spriteId)) {
      errors.push(`Visual sprite '${spriteId}' is not assigned to an asset pack.`);
    }
  }

  for (const atlasId of atlasIds) {
    if (!assignedAtlasIds.has(atlasId)) {
      errors.push(`Visual atlas '${atlasId}' is not assigned to an asset pack.`);
    }
  }
}

function isVisualAssetBudgetGroup(
  value: string,
): value is VisualAssetBudgetGroup {
  return visualAssetBudgetGroups.includes(value as VisualAssetBudgetGroup);
}

function isVisualAssetLoadPhase(value: string): value is VisualAssetLoadPhase {
  return visualAssetLoadPhases.includes(value as VisualAssetLoadPhase);
}

function isVisualZoneKind(value: string): value is VisualZoneKind {
  return visualZoneKinds.includes(value as VisualZoneKind);
}

function validateHexColor(
  errors: string[],
  label: string,
  value: string | undefined,
): void {
  if (value === undefined || !hexColorPattern.test(value)) {
    errors.push(`${label} must be a hex color.`);
  }
}

function validateBoolean(
  errors: string[],
  label: string,
  value: boolean,
): void {
  if (typeof value !== 'boolean') {
    errors.push(`${label} must be a boolean.`);
  }
}

function validateFiniteNumber(
  errors: string[],
  label: string,
  value: number,
): void {
  if (!Number.isFinite(value)) {
    errors.push(`${label} must be finite.`);
  }
}

function validateNonNegativeNumber(
  errors: string[],
  label: string,
  value: number,
): void {
  if (!Number.isFinite(value) || value < 0) {
    errors.push(`${label} must be 0 or greater.`);
  }
}

function validatePositiveNumber(
  errors: string[],
  label: string,
  value: number,
): void {
  if (!Number.isFinite(value) || value <= 0) {
    errors.push(`${label} must be greater than 0.`);
  }
}

function validatePercentage(errors: string[], label: string, value: number): void {
  if (!Number.isFinite(value) || value < 0 || value > 1) {
    errors.push(`${label} must be between 0 and 1.`);
  }
}

function validateInteger(errors: string[], label: string, value: number): void {
  if (!Number.isInteger(value)) {
    errors.push(`${label} must be an integer.`);
  }
}

function validateVisualWorldSpriteAnimation(
  errors: string[],
  label: string,
  animation: VisualWorldSpriteAnimationManifest,
  sprite: VisualSpriteManifest | undefined,
): void {
  if (animation.frames.length === 0) {
    errors.push(`${label}.frames must include at least one frame.`);
  }

  animation.frames.forEach((frame, frameIndex) => {
    validateVisualWorldSpriteFrame(
      errors,
      `${label}.frames.${frameIndex}`,
      frame,
      sprite,
    );
  });

  validatePositiveNumber(errors, `${label}.frameRate`, animation.frameRate);

  if (animation.phaseOffsetMs !== undefined) {
    validateNonNegativeNumber(
      errors,
      `${label}.phaseOffsetMs`,
      animation.phaseOffsetMs,
    );
  }

  if (animation.reducedMotionFrame !== undefined) {
    validateVisualWorldSpriteFrame(
      errors,
      `${label}.reducedMotionFrame`,
      animation.reducedMotionFrame,
      sprite,
    );

    if (
      !animation.frames.some(
        (frame) => frame === animation.reducedMotionFrame,
      )
    ) {
      errors.push(`${label}.reducedMotionFrame must be one of frames.`);
    }
  }
}

function validateVisualWorldSpriteFrame(
  errors: string[],
  label: string,
  frame: VisualWorldSpriteFrame,
  sprite: VisualSpriteManifest | undefined,
): void {
  if (typeof frame === 'number') {
    if (!Number.isInteger(frame) || frame < 0) {
      errors.push(`${label} must be a non-negative integer.`);
      return;
    }

    validateVisualWorldSpriteNumericFrame(errors, label, frame, sprite);
    return;
  }

  if (typeof frame === 'string') {
    if (!resourceIdPattern.test(frame)) {
      errors.push(`${label} must be a valid frame id.`);
    }
    return;
  }

  errors.push(`${label} must be a number or string frame id.`);
}

function validateVisualWorldSpriteNumericFrame(
  errors: string[],
  label: string,
  frame: number,
  sprite: VisualSpriteManifest | undefined,
): void {
  if (!sprite || sprite.atlas) {
    return;
  }

  if (!sprite.frameSize) {
    errors.push(
      `${label} uses a numeric frame but sprite '${sprite.id}' is not a sprite sheet.`,
    );
    return;
  }

  const frameCount = getVisualSpriteFrameCount(sprite);

  if (frameCount !== undefined && frame >= frameCount) {
    errors.push(
      `${label} must be less than sprite '${sprite.id}' frame count ${frameCount}.`,
    );
  }
}

function getVisualSpriteFrameCount(
  sprite: VisualSpriteManifest,
): number | undefined {
  if (!sprite.frameSize) {
    return undefined;
  }

  const columns = sprite.size.width / sprite.frameSize.width;
  const rows = sprite.size.height / sprite.frameSize.height;

  if (!Number.isInteger(columns) || !Number.isInteger(rows)) {
    return undefined;
  }

  return columns * rows;
}

function getVisualWorldSpriteFrameIndex(
  frames: readonly VisualWorldSpriteFrame[],
  frame: VisualWorldSpriteFrame,
): number {
  const frameIndex = frames.findIndex((candidate) => candidate === frame);

  return frameIndex >= 0 ? frameIndex : 0;
}

function loadPixelArtDirection(
  pixelArt: PixelArtDirectionManifest,
): PixelArtDirection {
  return {
    pixelGrid: pixelArt.pixelGrid,
    outline: {
      color: hexColorToNumber(pixelArt.outline.color),
      highlightColor: hexColorToNumber(pixelArt.outline.highlightColor),
      width: pixelArt.outline.width,
      interactiveWidth: pixelArt.outline.interactiveWidth,
    },
    shadow: {
      color: hexColorToNumber(pixelArt.shadow.color),
      alpha: pixelArt.shadow.alpha,
      offsetX: pixelArt.shadow.offsetX,
      offsetY: pixelArt.shadow.offsetY,
      scale: pixelArt.shadow.scale,
    },
    zones: {
      city: loadPixelArtZoneDirection(pixelArt.zones.city),
      metro: loadPixelArtZoneDirection(pixelArt.zones.metro),
      restaurant: loadPixelArtZoneDirection(pixelArt.zones.restaurant),
      nature: loadPixelArtZoneDirection(pixelArt.zones.nature),
    },
  };
}

function loadPixelArtZoneDirection(
  zone: PixelArtZoneDirectionManifest,
): PixelArtZoneDirection {
  return {
    palette: {
      background: hexColorToNumber(zone.palette.background),
      ground: hexColorToNumber(zone.palette.ground),
      midtone: hexColorToNumber(zone.palette.midtone),
      shadow: hexColorToNumber(zone.palette.shadow),
      highlight: hexColorToNumber(zone.palette.highlight),
      accent: hexColorToNumber(zone.palette.accent),
    },
    detail: zone.detail,
  };
}

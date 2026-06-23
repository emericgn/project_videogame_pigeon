import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_VISUAL_THEME_ID,
  defaultVisualThemeManifest,
} from '../../src/themes/defaultVisualTheme';
import {
  hexColorToNumber,
  loadVisualTheme,
  resolveVisualWorldSpriteAnimationFrame,
  validateVisualThemeManifest,
  type VisualThemeManifest,
} from '../../src/themes/visualTheme';

const expectedBoisForestAssetIds = [
  'bois-de-vincennes-forest-tileset-32x32',
  'bois-de-vincennes-forest-rocks-124x124-sheet',
  'bois-de-vincennes-forest-leaves-32x32-sheet',
  'bois-de-vincennes-forest-tree-1',
  'bois-de-vincennes-forest-tree-2',
  'bois-de-vincennes-forest-tree-3',
] as const;
const expectedUiAtlasAssets = [
  'craftpix-cyberpunk-icon-01-32x32',
  'craftpix-cyberpunk-icon-08-32x32',
  'craftpix-cyberpunk-icon-33-32x32',
  'craftpix-undead-loot-icon-07-32x32',
  'craftpix-mineral-icon-01-32x32',
  'craftpix-mineral-icon-10-32x32',
] as const;
const expectedPlayerRuntimeAssetIds = [
  'player-polished-pigeon-idle-256x256',
  'player-polished-pigeon-run-256x256-sheet',
] as const;
const expectedApprovedGeneratedAssetIds = [
  ...expectedPlayerRuntimeAssetIds,
  'player-polished-pigeon-sword-384x288-sheet',
  'paris-pigeon-game-icon-64x64',
  'paris-pigeon-game-icon-192x192',
  'paris-pigeon-game-icon-512x512',
] as const;

const expectedCraftPixBatch1RuntimeAssetIds = [
  'craftpix-topdown-tree-plain-2',
  'craftpix-topdown-tree-broken-4',
  'craftpix-undead-bones-6',
  'craftpix-crystal-yellow-3',
  'craftpix-ruins-brown-gray-2',
  'craftpix-glassblower-light-animation-sheet',
] as const;

const heldCraftPixBatch1RuntimeAssetIds = [
  'craftpix-fantasy-ui-icons-16x16-sheet',
  'craftpix-bridges-topdown-tileset',
  'craftpix-cursed-land-ground-tileset',
  'craftpix-undead-skull-pile',
] as const;
const expectedCraftPixBatch2RuntimeAssetIds = [
  'craftpix-green-zone-bush-17-50x25',
  'craftpix-topdown-bush-pink-flowers-32x32',
  'craftpix-topdown-fern-1-32x32',
  'craftpix-green-zone-stone-6-70x44',
  'craftpix-forest-chanterelles-1-32x32',
  'craftpix-cave-crystal-blue-green-32x32',
  'craftpix-cave-mushroom-1-light-32x32',
  'craftpix-green-zone-bench-1-45x22',
  'craftpix-cloud-white-shape-2-144x33',
  'craftpix-loot-envelope-32x32',
] as const;
const heldCraftPixBatch2RuntimeAssetIds = [
  'craftpix-hunt-boar-walk-32x32-sheet',
  'craftpix-mine-lantern-32x32',
  'craftpix-topdown-bush-simple-2-32x32',
] as const;
const expectedAmbientActorRuntimeAssetIds = [
  'craftpix-hunt-hare-walk-32x32-sheet',
  'craftpix-hunt-black-grouse-flight-32x32-sheet',
  'craftpix-street-rat-walk-32x32-sheet',
  'craftpix-street-cat-1-walk-48x48-sheet',
  'craftpix-street-dog-1-walk-48x48-sheet',
  'craftpix-stalingrad-station-regular-1-idle-128x128-sheet',
] as const;
const expectedAmbientActorTargetIds = [
  'ambient_crumb_cafe_cat',
  'ambient_terrace_table_dog',
  'ambient_bois_night_hare',
  'ambient_catacombes_tunnel_rat',
  'ambient_marais_terrasse_cat',
  'ambient_quais_grouse_auditor',
  'ambient_stalingrad_station_regular',
  'ambient_ratp_checkpoint_rat',
  'ambient_republique_route_dog',
] as const;
const p89AssetDensityZoneIds = [
  'rue_des_miettes',
  'cite_station_platform',
  'bistro_crumbs_interior',
  'square_plume_park',
  'bois_vincennes_night_clearing',
  'catacombes_service_tunnels',
  'zone_marais_gallery_terrasse',
  'zone_quais_fanfare_bouquinistes',
  'stalingrad_ticket_court',
  'ratp_controller_corridor',
  'place_republique_strike',
  'future_clean_city_order_route',
] as const;
const p89AssetDensityUiAssetSetIds = [
  'hud',
  'dialogue',
  'quest-log',
  'inventory',
  'map',
  'pause',
  'completion',
] as const;
const p89AssetDensityFloor = 8;
const expectedP89AssetDensityRuntimeAssetIds = [
  'craftpix-street-city4-pale-houses-midground-1920x1080',
  'craftpix-street-city4-pale-fountain-bush-midground-1920x1080',
  'craftpix-sky-clouds-02-layer-1-576x324',
  'craftpix-cloud-gray-shape-2-190x46',
  'craftpix-bridges-water-animation-sheet',
  'craftpix-glassblower-forge-prop',
  'interior-isometric-floor-atlas-96x96',
  'craftpix-stalingrad-station-regular-2-idle-128x128-sheet',
  'craftpix-stalingrad-station-regular-3-idle-128x128-sheet',
  'craftpix-green-zone-fountain-1-72x72',
  'craftpix-topdown-bush-blue-flowers-32x32',
  'craftpix-topdown-bush-simple-1-32x32',
  'craftpix-cave-crystal-white-32x32',
  'craftpix-cave-rock-beige-light-64x64',
] as const;
interface AssetManifestEntry {
  readonly approved_for_commercial_use?: boolean;
  readonly approved_for_project_use?: boolean;
  readonly id?: string;
  readonly project_use_scope?: string;
  readonly source_type?: string;
}

interface AssetManifest {
  readonly assets: readonly AssetManifestEntry[];
  readonly atlases?: readonly {
    readonly group_id: string;
    readonly members?: readonly {
      readonly asset_id: string;
    }[];
  }[];
}

interface RuntimePackMetadata {
  readonly kind: string;
  readonly packs: VisualThemeManifest['assetPacks'];
  readonly themeId: string;
}

describe('visual theme manifests', () => {
  it('loads the default visual theme manifest into Phaser-friendly colors', () => {
    const theme = loadVisualTheme(defaultVisualThemeManifest);

    expect(theme.id).toBe(DEFAULT_VISUAL_THEME_ID);
    expect(theme.scene.streetColor).toBe(hexColorToNumber('#6f7480'));
    expect(theme.uiSkin.colors.panelText).toBe('#fff8e8');
    expect(theme.uiSkin.borderWidth).toBe(2);
    expect(theme.pixelArt.pixelGrid.tileSize).toBe(16);
    expect(theme.pixelArt.outline.color).toBe(hexColorToNumber('#1d2732'));
    expect(theme.pixelArt.zones.metro.palette.accent).toBe(
      hexColorToNumber('#d6a94f'),
    );
    expect(theme.assetRoot).toBe('assets/processed');
    expect(theme.atlases[0]?.id).toBe('ui-atlas');
    expect(theme.atlases[0]?.groupId).toBe('ui');
    expect(theme.atlases[0]?.source.imagePath).toBe(
      'assets/atlases/paris_paper_cutout/ui-atlas.png',
    );
    expect(theme.atlases[0]?.source.metadataPath).toBe(
      'assets/atlases/paris_paper_cutout/ui-atlas.json',
    );
    expect(theme.assetPacks.map((pack) => pack.id)).toEqual([
      'ui-startup',
      'player-startup',
      'player-motion-deferred',
      'shared-vfx-startup',
      'shared-zone-visuals',
      'city-zone-visuals',
      'metro-zone-visuals',
      'nature-zone-visuals',
      'interiors-zone-visuals',
    ]);
    expect(
      theme.sprites.find(
        (sprite) => sprite.id === 'bois-de-vincennes-forest-tileset-32x32',
      )?.source.path,
    ).toBe('tilesets/bois-de-vincennes-forest-tileset-32x32.png');
    expect(
      theme.sprites.find(
        (sprite) => sprite.id === 'player-polished-pigeon-idle-256x256',
      )?.approval,
    ).toEqual({
      approvedForCommercialUse: false,
      approvedForProjectUse: true,
    });
    expect(
      theme.sprites.find(
        (sprite) => sprite.id === 'player-polished-pigeon-run-256x256-sheet',
      )?.frameSize,
    ).toEqual({
      width: 256,
      height: 256,
    });
    expect(
      theme.assetPacks.find((pack) => pack.id === 'player-startup')?.spriteIds,
    ).toEqual(['player-polished-pigeon-idle-256x256']);
    expect(
      theme.assetPacks.find((pack) => pack.id === 'player-motion-deferred')
        ?.spriteIds,
    ).toEqual(['player-polished-pigeon-run-256x256-sheet']);
    expect(
      theme.sprites.find(
        (sprite) => sprite.id === 'bois-de-vincennes-forest-tree-1',
      )?.approval,
    ).toEqual({
      approvedForCommercialUse: false,
      approvedForProjectUse: true,
    });
    expect(
      theme.sprites.find(
        (sprite) => sprite.id === 'craftpix-tiny-hero-jump-dust-sheet',
      )?.frameSize,
    ).toEqual({
      width: 32,
      height: 32,
    });
    expect(theme.worldSprites.map((sprite) => sprite.id)).toContain(
      'catacombes-bone-permit-icon',
    );
  });

  it('only wires explicitly approved generated player art into runtime art', () => {
    const manifest = readAssetManifest();
    const manifestAssets = new Map(
      manifest.assets.map((asset) => [asset.id, asset]),
    );
    const runtimeAssetIds = new Set([
      ...defaultVisualThemeManifest.sprites.map((sprite) => sprite.id),
      ...(defaultVisualThemeManifest.worldSprites ?? []).map(
        (worldSprite) => worldSprite.assetId,
      ),
    ]);
    const generatedRuntimeAssetIds = [...runtimeAssetIds].filter(
      (assetId) => manifestAssets.get(assetId)?.source_type === 'generated',
    );
    const approvedGeneratedAssets = manifest.assets
      .filter(
        (asset) =>
          asset.source_type === 'generated' &&
          asset.approved_for_project_use === true,
      );
    const approvedGeneratedAssetIds = approvedGeneratedAssets.map(
      (asset) => asset.id,
    );

    expect(generatedRuntimeAssetIds.sort()).toEqual(
      [...expectedPlayerRuntimeAssetIds].sort(),
    );
    expect(approvedGeneratedAssetIds.sort()).toEqual(
      [...expectedApprovedGeneratedAssetIds].sort(),
    );
    for (const asset of approvedGeneratedAssets) {
      expect(asset.approved_for_commercial_use).toBe(false);
      expect(asset.project_use_scope).toBe('non-commercial');
    }
    expect(
      manifest.atlases?.some((atlas) => atlas.group_id === 'player'),
    ).toBe(false);
  });

  it('wires the reviewed UI group through atlas metadata without direct PNG payloads', () => {
    const theme = loadVisualTheme(defaultVisualThemeManifest);
    const sprites = new Map(theme.sprites.map((sprite) => [sprite.id, sprite]));

    for (const assetId of expectedUiAtlasAssets) {
      const sprite = sprites.get(assetId);

      expect(sprite?.atlas).toEqual({
        atlasId: 'ui-atlas',
        frameKey: assetId,
      });
      expect(sprite?.source.path).toBe(`ui/${assetId}.png`);
      expect(sprite?.source.runtimeUrl).toBeUndefined();
      expect(sprite?.approval).toEqual({
        approvedForCommercialUse: true,
        approvedForProjectUse: true,
      });
    }
  });

  it('wires the reviewed Bois forest replacement pass through theme data', () => {
    const theme = loadVisualTheme(defaultVisualThemeManifest);
    const sprites = new Map(theme.sprites.map((sprite) => [sprite.id, sprite]));
    const boisWorldSprites = theme.worldSprites.filter(
      (sprite) =>
        sprite.target.kind === 'zone' &&
        sprite.target.id === 'bois_vincennes_night_clearing',
    );

    for (const assetId of expectedBoisForestAssetIds) {
      expect(sprites.get(assetId)?.approval).toEqual({
        approvedForCommercialUse: false,
        approvedForProjectUse: true,
      });
    }

    expect(
      sprites.get('bois-de-vincennes-forest-tileset-32x32')?.frameSize,
    ).toEqual({
      width: 32,
      height: 32,
    });
    expect(
      sprites.get('bois-de-vincennes-forest-rocks-124x124-sheet')?.frameSize,
    ).toEqual({
      width: 124,
      height: 124,
    });
    expect(
      sprites.get('bois-de-vincennes-forest-leaves-32x32-sheet')?.frameSize,
    ).toEqual({
      width: 32,
      height: 32,
    });

    const expectedBoisForestAssetIdSet = new Set(expectedBoisForestAssetIds);
    const boisForestReplacementSprites = boisWorldSprites.filter((sprite) =>
      expectedBoisForestAssetIdSet.has(
        sprite.assetId as (typeof expectedBoisForestAssetIds)[number],
      ),
    );

    expect(
      new Set(boisForestReplacementSprites.map((sprite) => sprite.assetId)),
    ).toEqual(new Set(expectedBoisForestAssetIds));
    expect(
      boisForestReplacementSprites.every(
        (sprite) => sprite.target.kind === 'zone',
      ),
    ).toBe(true);
    expect(
      boisWorldSprites.map((sprite) => sprite.assetId),
    ).toEqual(
      expect.arrayContaining([
        ...expectedBoisForestAssetIds,
        'craftpix-topdown-tree-plain-2',
        'craftpix-topdown-tree-broken-4',
      ]),
    );
    expect(
      boisWorldSprites.every((sprite) => sprite.target.kind === 'zone'),
    ).toBe(true);
    expect(
      theme.worldSprites.some(
        (sprite) => sprite.assetId === 'owner-approved-critter-boar-idle-sheet',
      ),
    ).toBe(false);
    expect(
      theme.sprites.some(
        (sprite) => sprite.id === 'craftpix-cyberpunk-icon-19-32x32',
      ),
    ).toBe(false);
  });

  it('wires the reviewed CraftPix batch1 decorative runtime slice through theme data', () => {
    const theme = loadVisualTheme(defaultVisualThemeManifest);
    const sprites = new Map(theme.sprites.map((sprite) => [sprite.id, sprite]));
    const worldSpriteAssetIds = new Set(
      theme.worldSprites.map((sprite) => sprite.assetId),
    );

    for (const assetId of expectedCraftPixBatch1RuntimeAssetIds) {
      expect(sprites.get(assetId)?.approval).toEqual({
        approvedForCommercialUse: false,
        approvedForProjectUse: true,
      });
      expect(worldSpriteAssetIds.has(assetId)).toBe(true);
    }

    expect(
      sprites.get('craftpix-glassblower-light-animation-sheet')?.frameSize,
    ).toEqual({
      width: 128,
      height: 48,
    });
    expect(
      theme.worldSprites.find(
        (sprite) =>
          sprite.id === 'marais-craftpix-plinth-warm-light',
      )?.target,
    ).toEqual({
      kind: 'interactable',
      id: 'prop_gallery_living_art_plinth',
    });
    expect(
      theme.worldSprites.find(
        (sprite) => sprite.id === 'republique-craftpix-rubble-corner',
      )?.target,
    ).toEqual({
      kind: 'zone',
      id: 'place_republique_strike',
    });

    for (const assetId of heldCraftPixBatch1RuntimeAssetIds) {
      expect(sprites.has(assetId)).toBe(false);
      expect(worldSpriteAssetIds.has(assetId)).toBe(false);
    }
  });

  it('validates and resolves visual theme world sprite animation timing', () => {
    const animatedManifest = {
      ...defaultVisualThemeManifest,
      worldSprites: [
        {
          id: 'marais-plinth-light-animated-test',
          assetId: 'craftpix-glassblower-light-animation-sheet',
          target: {
            kind: 'interactable',
            id: 'prop_gallery_living_art_plinth',
          },
          position: {
            x: 0,
            y: -58,
          },
          animation: {
            frames: [0, 1, 2],
            frameRate: 4,
            reducedMotionFrame: 1,
            phaseOffsetMs: 125,
          },
        },
      ],
    } satisfies VisualThemeManifest;

    const theme = loadVisualTheme(animatedManifest);
    const animation = theme.worldSprites[0]?.animation;

    expect(validateVisualThemeManifest(animatedManifest)).toEqual({
      ok: true,
      errors: [],
    });
    expect(animation).toEqual({
      frames: [0, 1, 2],
      frameRate: 4,
      reducedMotionFrame: 1,
      phaseOffsetMs: 125,
    });

    if (!animation) {
      throw new Error('Expected animated world sprite test animation.');
    }

    expect(
      resolveVisualWorldSpriteAnimationFrame(animation, 0, false),
    ).toEqual({
      frame: 0,
      frameIndex: 0,
      reducedMotion: false,
    });
    expect(
      resolveVisualWorldSpriteAnimationFrame(animation, 125, false),
    ).toEqual({
      frame: 1,
      frameIndex: 1,
      reducedMotion: false,
    });
    expect(
      resolveVisualWorldSpriteAnimationFrame(animation, 0, true),
    ).toEqual({
      frame: 1,
      frameIndex: 1,
      reducedMotion: true,
    });
  });

  it('wires the CraftPix batch2 decorative runtime slice as direct small PNGs', () => {
    const theme = loadVisualTheme(defaultVisualThemeManifest);
    const sprites = new Map(theme.sprites.map((sprite) => [sprite.id, sprite]));
    const worldSpriteAssetIds = new Set(
      theme.worldSprites.map((sprite) => sprite.assetId),
    );

    for (const assetId of expectedCraftPixBatch2RuntimeAssetIds) {
      expect(sprites.get(assetId)?.atlas).toBeUndefined();
      expect(sprites.get(assetId)?.approval).toEqual({
        approvedForCommercialUse: false,
        approvedForProjectUse: true,
      });
      expect(worldSpriteAssetIds.has(assetId)).toBe(true);
      expect(getPackForSprite(theme, assetId)).toBeDefined();
    }

    expect(
      theme.worldSprites.find(
        (sprite) => sprite.id === 'quais-batch2-promenade-bench',
      )?.target,
    ).toEqual({
      kind: 'zone',
      id: 'zone_quais_fanfare_bouquinistes',
    });
    expect(
      theme.worldSprites.find(
        (sprite) => sprite.id === 'republique-batch2-envelope-signal',
      )?.target,
    ).toEqual({
      kind: 'zone',
      id: 'place_republique_strike',
    });

    for (const assetId of heldCraftPixBatch2RuntimeAssetIds) {
      expect(sprites.has(assetId)).toBe(false);
      expect(worldSpriteAssetIds.has(assetId)).toBe(false);
    }
  });

  it('keeps P8.9 gameplay screens above the asset-density floor', () => {
    const theme = loadVisualTheme(defaultVisualThemeManifest);
    const sprites = new Map(theme.sprites.map((sprite) => [sprite.id, sprite]));
    const uiAssetSets = new Map(
      theme.uiAssetSets.map((assetSet) => [assetSet.id, assetSet.spriteIds]),
    );
    const zoneWorldSprites = theme.worldSprites.filter(
      (sprite) => sprite.target.kind === 'zone',
    );
    const zoneCounts = new Map<string, number>();

    for (const sprite of zoneWorldSprites) {
      zoneCounts.set(
        sprite.target.id,
        (zoneCounts.get(sprite.target.id) ?? 0) + 1,
      );
    }

    for (const zoneId of p89AssetDensityZoneIds) {
      expect(zoneCounts.get(zoneId) ?? 0).toBeGreaterThanOrEqual(
        p89AssetDensityFloor,
      );
    }

    for (const assetSetId of p89AssetDensityUiAssetSetIds) {
      const assetIds = uiAssetSets.get(assetSetId) ?? [];

      expect(assetIds.length).toBeGreaterThanOrEqual(p89AssetDensityFloor);
      for (const assetId of assetIds) {
        expect(sprites.has(assetId)).toBe(true);
        expect(getPackForSprite(theme, assetId)).toBeDefined();
      }
    }

    for (const assetId of expectedP89AssetDensityRuntimeAssetIds) {
      expect(sprites.get(assetId)?.approval).toEqual({
        approvedForCommercialUse: false,
        approvedForProjectUse: true,
      });
      expect(getPackForSprite(theme, assetId)).toBeDefined();
      expect(
        zoneWorldSprites.some((worldSprite) => worldSprite.assetId === assetId),
      ).toBe(true);
    }
  });

  it('wires approved animated ambient actors as non-interactive theme targets', () => {
    const theme = loadVisualTheme(defaultVisualThemeManifest);
    const sprites = new Map(theme.sprites.map((sprite) => [sprite.id, sprite]));
    const ambientWorldSprites = theme.worldSprites.filter(
      (sprite) => sprite.target.kind === 'ambientActor',
    );

    for (const assetId of expectedAmbientActorRuntimeAssetIds) {
      expect(sprites.get(assetId)?.atlas).toBeUndefined();
      expect(sprites.get(assetId)?.frameSize).toBeDefined();
      expect(sprites.get(assetId)?.approval).toEqual({
        approvedForCommercialUse: false,
        approvedForProjectUse: true,
      });
      expect(getPackForSprite(theme, assetId)).toBeDefined();
    }

    expect(ambientWorldSprites.map((sprite) => sprite.target.id)).toEqual(
      expectedAmbientActorTargetIds,
    );

    for (const sprite of ambientWorldSprites) {
      expect(sprite.animation?.frames.length).toBeGreaterThan(1);
      expect(sprite.animation?.frameRate).toBeGreaterThan(0);
      expect(sprite.animation?.reducedMotionFrame).toBeDefined();
    }

    expect(
      ambientWorldSprites.find(
        (sprite) =>
          sprite.target.id === 'ambient_stalingrad_station_regular',
      )?.assetId,
    ).toBe('craftpix-stalingrad-station-regular-1-idle-128x128-sheet');
  });

  it('validates the committed default visual theme manifest', () => {
    expect(validateVisualThemeManifest(defaultVisualThemeManifest)).toEqual({
      ok: true,
      errors: [],
    });
  });

  it('assigns every runtime sprite and atlas to one visual asset pack', () => {
    const theme = loadVisualTheme(defaultVisualThemeManifest);
    const metadata = readRuntimePackMetadata();
    const assignedSpriteIds = new Map<string, string>();
    const assignedAtlasIds = new Map<string, string>();

    expect(metadata).toMatchObject({
      kind: 'visual-theme-runtime-packs',
      themeId: DEFAULT_VISUAL_THEME_ID,
    });
    expect(defaultVisualThemeManifest.assetPacks).toEqual(metadata.packs);

    for (const pack of theme.assetPacks) {
      for (const spriteId of pack.spriteIds ?? []) {
        expect(assignedSpriteIds.has(spriteId)).toBe(false);
        assignedSpriteIds.set(spriteId, pack.id);
      }

      for (const atlasId of pack.atlasIds ?? []) {
        expect(assignedAtlasIds.has(atlasId)).toBe(false);
        assignedAtlasIds.set(atlasId, pack.id);
      }
    }

    expect([...assignedSpriteIds.keys()].sort()).toEqual(
      theme.sprites.map((sprite) => sprite.id).sort(),
    );
    expect([...assignedAtlasIds.keys()].sort()).toEqual(
      theme.atlases.map((atlas) => atlas.id).sort(),
    );
    expect(
      theme.assetPacks.find((pack) => pack.id === 'nature-zone-visuals'),
    ).toMatchObject({
      budgetGroup: 'nature',
      loadPhase: 'zone-entry',
      zoneIds: ['bois_vincennes_night_clearing'],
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
      sprites: defaultVisualThemeManifest.sprites.map((sprite) =>
        sprite.id === 'bois-de-vincennes-forest-tileset-32x32'
          ? {
              ...sprite,
              source: {
                path: '/absolute.png',
              },
            }
          : sprite,
      ),
    } satisfies VisualThemeManifest;

    expect(validateVisualThemeManifest(malformed).errors).toEqual(
      expect.arrayContaining([
        `Visual theme '${DEFAULT_VISUAL_THEME_ID}' has an unsafe asset root.`,
        'scene.streetColor must be a hex color.',
        "Visual sprite 'bois-de-vincennes-forest-tileset-32x32' has an unsafe source path.",
      ]),
    );
    expect(() => loadVisualTheme(malformed)).toThrow(
      `Invalid visual theme '${DEFAULT_VISUAL_THEME_ID}'`,
    );
  });

  it('rejects unsafe atlas metadata and invalid sprite atlas references', () => {
    const malformed = {
      ...defaultVisualThemeManifest,
      atlases: [
        {
          ...defaultVisualThemeManifest.atlases[0],
          source: {
            ...defaultVisualThemeManifest.atlases[0].source,
            imagePath: '../ui-atlas.png',
            metadataPath: '/absolute/ui-atlas.json',
          },
        },
        {
          ...defaultVisualThemeManifest.atlases[0],
        },
      ],
      sprites: defaultVisualThemeManifest.sprites.map((sprite) =>
        sprite.id === 'bois-de-vincennes-forest-tileset-32x32'
          ? {
              ...sprite,
              atlas: {
                atlasId: 'missing-atlas',
                frameKey: 'bad frame key',
              },
            }
          : sprite,
      ),
    } satisfies VisualThemeManifest;

    expect(validateVisualThemeManifest(malformed).errors).toEqual(
      expect.arrayContaining([
        "Duplicate visual atlas id 'ui-atlas'.",
        "Visual atlas 'ui-atlas' has an unsafe image path.",
        "Visual atlas 'ui-atlas' has an unsafe metadata path.",
        "Visual sprite 'bois-de-vincennes-forest-tileset-32x32' references missing atlas 'missing-atlas'.",
        "Visual sprite 'bois-de-vincennes-forest-tileset-32x32' has invalid atlas frame key 'bad frame key'.",
      ]),
    );
  });

  it('rejects invalid pixel-art direction and UI skin tokens', () => {
    const malformed = {
      ...defaultVisualThemeManifest,
      uiSkin: {
        ...defaultVisualThemeManifest.uiSkin,
        colors: {
          ...defaultVisualThemeManifest.uiSkin.colors,
          panelBorder: 'gold',
        },
        borderWidth: -1,
        shadowOffset: {
          ...defaultVisualThemeManifest.uiSkin.shadowOffset,
          x: -2,
        },
      },
      pixelArt: {
        ...defaultVisualThemeManifest.pixelArt,
        pixelGrid: {
          ...defaultVisualThemeManifest.pixelArt.pixelGrid,
          virtualPixelSize: 0,
        },
        outline: {
          ...defaultVisualThemeManifest.pixelArt.outline,
          highlightColor: 'cream',
          width: -1,
        },
        shadow: {
          ...defaultVisualThemeManifest.pixelArt.shadow,
          alpha: 1.2,
          scale: 0,
        },
        zones: {
          ...defaultVisualThemeManifest.pixelArt.zones,
          metro: {
            ...defaultVisualThemeManifest.pixelArt.zones.metro,
            palette: {
              ...defaultVisualThemeManifest.pixelArt.zones.metro.palette,
              accent: 'ticket-yellow',
            },
            detail: {
              ...defaultVisualThemeManifest.pixelArt.zones.metro.detail,
              backgroundLayerCount: 2.5,
              propDensity: 1.1,
            },
          },
        },
      },
    } satisfies VisualThemeManifest;

    expect(validateVisualThemeManifest(malformed).errors).toEqual(
      expect.arrayContaining([
        'uiSkin.colors.panelBorder must be a hex color.',
        'uiSkin.borderWidth must be 0 or greater.',
        'uiSkin.shadowOffset.x must be 0 or greater.',
        'pixelArt.pixelGrid.virtualPixelSize must be greater than 0.',
        'pixelArt.outline.highlightColor must be a hex color.',
        'pixelArt.outline.width must be 0 or greater.',
        'pixelArt.shadow.alpha must be between 0 and 1.',
        'pixelArt.shadow.scale must be greater than 0.',
        'pixelArt.zones.metro.palette.accent must be a hex color.',
        'pixelArt.zones.metro.detail.backgroundLayerCount must be an integer.',
        'pixelArt.zones.metro.detail.propDensity must be between 0 and 1.',
      ]),
    );
    expect(() => loadVisualTheme(malformed)).toThrow(
      `Invalid visual theme '${DEFAULT_VISUAL_THEME_ID}'`,
    );
  });

  it('rejects invalid visual theme world sprite wiring', () => {
    const malformed = {
      ...defaultVisualThemeManifest,
      worldSprites: [
        {
          id: 'bad world sprite',
          assetId: 'missing-runtime-asset',
          target: {
            kind: 'interactable',
            id: 'bad target id',
          },
          position: {
            x: Number.NaN,
            y: 0,
          },
          scale: 0,
          alpha: 2,
        },
      ],
    } satisfies VisualThemeManifest;

    expect(validateVisualThemeManifest(malformed).errors).toEqual(
      expect.arrayContaining([
        "Visual world sprite id 'bad world sprite' is not a valid resource id.",
        "Visual world sprite 'bad world sprite' references missing sprite 'missing-runtime-asset'.",
        "Visual world sprite 'bad world sprite' has invalid target id 'bad target id'.",
        'worldSprites.bad world sprite.position.x must be finite.',
        'worldSprites.bad world sprite.scale must be greater than 0.',
        'worldSprites.bad world sprite.alpha must be between 0 and 1.',
      ]),
    );
  });

  it('rejects invalid visual theme world sprite animation wiring', () => {
    const malformed = {
      ...defaultVisualThemeManifest,
      worldSprites: [
        {
          id: 'bad-animation',
          assetId: 'craftpix-glassblower-light-animation-sheet',
          target: {
            kind: 'interactable',
            id: 'prop_gallery_living_art_plinth',
          },
          position: {
            x: 0,
            y: -58,
          },
          frame: -1,
          animation: {
            frames: [0, 6, 'bad frame key'],
            frameRate: 0,
            reducedMotionFrame: 3,
            phaseOffsetMs: -25,
          },
        },
      ],
    } satisfies VisualThemeManifest;

    expect(validateVisualThemeManifest(malformed).errors).toEqual(
      expect.arrayContaining([
        'worldSprites.bad-animation.frame must be a non-negative integer.',
        "worldSprites.bad-animation.animation.frames.1 must be less than sprite 'craftpix-glassblower-light-animation-sheet' frame count 6.",
        'worldSprites.bad-animation.animation.frames.2 must be a valid frame id.',
        'worldSprites.bad-animation.animation.frameRate must be greater than 0.',
        'worldSprites.bad-animation.animation.phaseOffsetMs must be 0 or greater.',
        'worldSprites.bad-animation.animation.reducedMotionFrame must be one of frames.',
      ]),
    );
  });
});

function getPackForSprite(
  theme: ReturnType<typeof loadVisualTheme>,
  spriteId: string,
) {
  return theme.assetPacks.find((pack) => pack.spriteIds?.includes(spriteId));
}

function readAssetManifest(): AssetManifest {
  return JSON.parse(
    readFileSync('assets/licenses/asset_manifest.json', 'utf8'),
  ) as AssetManifest;
}

function readRuntimePackMetadata(): RuntimePackMetadata {
  return JSON.parse(
    readFileSync(
      'assets/atlases/paris_paper_cutout/runtime-packs.json',
      'utf8',
    ),
  ) as RuntimePackMetadata;
}

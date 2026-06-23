import { expect, test, type Page } from '@playwright/test';

const DEBUG_STATE_KEY = '__PARIS_PIGEON_DEBUG__';
const RETIRED_GENERATED_PLAYER_ASSET_ID = 'player-idle-32x48';
const EXPECTED_PLAYER_ASSET_ID = 'player-polished-pigeon-idle-256x256';
const EXPECTED_PLAYER_ASSET_PATH =
  'assets/processed/characters/player-polished-pigeon-idle-256x256.png';
const EXPECTED_IMPORTED_ASSET_ID = 'bois-de-vincennes-forest-tree-1';
const EXPECTED_IMPORTED_ASSET_PATH =
  'assets/processed/props/bois-de-vincennes-forest-tree-1.png';
const EXPECTED_UI_ATLAS_ID = 'ui-atlas';
const EXPECTED_UI_ATLAS_IMAGE_PATH =
  'assets/atlases/paris_paper_cutout/ui-atlas.png';
const EXPECTED_UI_ATLAS_METADATA_PATH =
  'assets/atlases/paris_paper_cutout/ui-atlas.json';
const FIRST_PLAYABLE_ZONE_ID = 'rue_des_miettes';
const BOIS_ZONE_ID = 'bois_vincennes_night_clearing';
const CATACOMBES_ZONE_ID = 'catacombes_service_tunnels';
const MARAIS_ZONE_ID = 'zone_marais_gallery_terrasse';
const RIVER_QUAIS_ZONE_ID = 'zone_quais_fanfare_bouquinistes';
const STALINGRAD_ZONE_ID = 'stalingrad_ticket_court';
const RATP_ZONE_ID = 'ratp_controller_corridor';
const REPUBLIQUE_ZONE_ID = 'place_republique_strike';
const GENERATED_BOIS_FALLBACK_ASSET_ID =
  'bois-de-vincennes-free-party-tileset-32x32';
const HELD_RUNTIME_ASSET_ID = 'owner-approved-critter-boar-idle-sheet';
const REJECTED_RUNTIME_ASSET_ID = 'craftpix-cyberpunk-icon-19-32x32';
const HELD_CRAFTPIX_BATCH1_ASSET_ID = 'craftpix-fantasy-ui-icons-16x16-sheet';
const HELD_CRAFTPIX_BATCH2_ANIMAL_ASSET_ID =
  'craftpix-hunt-boar-walk-32x32-sheet';
const HELD_CRAFTPIX_BATCH2_ICON_ASSET_ID = 'craftpix-mine-lantern-32x32';
const SAVE_STORAGE_KEY = 'paris-pigeon-adventure:save';
const SETTINGS_STORAGE_KEY = 'paris-pigeon-adventure:settings';
const EXPECTED_BOIS_FOREST_ASSETS = [
  {
    id: 'bois-de-vincennes-forest-tileset-32x32',
    path: 'assets/processed/tilesets/bois-de-vincennes-forest-tileset-32x32.png',
  },
  {
    id: 'bois-de-vincennes-forest-rocks-124x124-sheet',
    path: 'assets/processed/props/bois-de-vincennes-forest-rocks-124x124-sheet.png',
  },
  {
    id: 'bois-de-vincennes-forest-leaves-32x32-sheet',
    path: 'assets/processed/props/bois-de-vincennes-forest-leaves-32x32-sheet.png',
  },
  {
    id: 'bois-de-vincennes-forest-tree-1',
    path: 'assets/processed/props/bois-de-vincennes-forest-tree-1.png',
  },
  {
    id: 'bois-de-vincennes-forest-tree-2',
    path: 'assets/processed/props/bois-de-vincennes-forest-tree-2.png',
  },
  {
    id: 'bois-de-vincennes-forest-tree-3',
    path: 'assets/processed/props/bois-de-vincennes-forest-tree-3.png',
  },
] as const;
const EXPECTED_BOIS_CRAFTPIX_BATCH1_ASSETS = [
  {
    id: 'craftpix-topdown-tree-plain-2',
    path: 'assets/processed/props/craftpix-topdown-tree-plain-2.png',
  },
  {
    id: 'craftpix-topdown-tree-broken-4',
    path: 'assets/processed/props/craftpix-topdown-tree-broken-4.png',
  },
] as const;
const EXPECTED_CATACOMBES_CRAFTPIX_BATCH1_WORLD_VISUALS = [
  {
    id: 'craftpix-undead-bones-6',
    path: 'assets/processed/props/craftpix-undead-bones-6.png',
    targetId: 'prop_catacombes_echo_skull_alcove',
  },
  {
    id: 'craftpix-crystal-yellow-3',
    path: 'assets/processed/props/craftpix-crystal-yellow-3.png',
    targetId: 'prop_catacombes_loose_candles',
  },
] as const;
const EXPECTED_MARAIS_CRAFTPIX_BATCH1_WORLD_VISUALS = [
  {
    id: 'craftpix-glassblower-light-animation-sheet',
    path: 'assets/processed/vfx/craftpix-glassblower-light-animation-sheet.png',
    targetId: 'prop_gallery_living_art_plinth',
  },
] as const;
const EXPECTED_BOIS_CRAFTPIX_BATCH2_WORLD_VISUALS = [
  {
    id: 'craftpix-green-zone-bush-17-50x25',
    path: 'assets/processed/props/craftpix-green-zone-bush-17-50x25.png',
    targetId: BOIS_ZONE_ID,
  },
  {
    id: 'craftpix-topdown-bush-pink-flowers-32x32',
    path: 'assets/processed/props/craftpix-topdown-bush-pink-flowers-32x32.png',
    targetId: BOIS_ZONE_ID,
  },
  {
    id: 'craftpix-topdown-fern-1-32x32',
    path: 'assets/processed/props/craftpix-topdown-fern-1-32x32.png',
    targetId: BOIS_ZONE_ID,
  },
  {
    id: 'craftpix-green-zone-stone-6-70x44',
    path: 'assets/processed/props/craftpix-green-zone-stone-6-70x44.png',
    targetId: BOIS_ZONE_ID,
  },
  {
    id: 'craftpix-forest-chanterelles-1-32x32',
    path: 'assets/processed/props/craftpix-forest-chanterelles-1-32x32.png',
    targetId: BOIS_ZONE_ID,
  },
  {
    id: 'craftpix-cloud-white-shape-2-144x33',
    path: 'assets/processed/backgrounds/craftpix-cloud-white-shape-2-144x33.png',
    targetId: BOIS_ZONE_ID,
  },
] as const;
const EXPECTED_CATACOMBES_CRAFTPIX_BATCH2_WORLD_VISUALS = [
  {
    id: 'craftpix-cave-crystal-blue-green-32x32',
    path: 'assets/processed/props/craftpix-cave-crystal-blue-green-32x32.png',
    targetId: 'prop_catacombes_loose_candles',
  },
  {
    id: 'craftpix-cave-mushroom-1-light-32x32',
    path: 'assets/processed/props/craftpix-cave-mushroom-1-light-32x32.png',
    targetId: CATACOMBES_ZONE_ID,
  },
  {
    id: 'craftpix-green-zone-stone-6-70x44',
    path: 'assets/processed/props/craftpix-green-zone-stone-6-70x44.png',
    targetId: CATACOMBES_ZONE_ID,
  },
] as const;
const EXPECTED_OTHER_CRAFTPIX_BATCH2_WORLD_VISUALS = [
  {
    id: 'craftpix-loot-envelope-32x32',
    path: 'assets/processed/ui/craftpix-loot-envelope-32x32.png',
    targetId: 'prop_gallery_living_art_plinth',
    zoneId: MARAIS_ZONE_ID,
  },
  {
    id: 'craftpix-green-zone-bench-1-45x22',
    path: 'assets/processed/props/craftpix-green-zone-bench-1-45x22.png',
    targetId: RIVER_QUAIS_ZONE_ID,
    zoneId: RIVER_QUAIS_ZONE_ID,
  },
  {
    id: 'craftpix-loot-envelope-32x32',
    path: 'assets/processed/ui/craftpix-loot-envelope-32x32.png',
    targetId: REPUBLIQUE_ZONE_ID,
    zoneId: REPUBLIQUE_ZONE_ID,
  },
] as const;
const EXPECTED_UI_ATLAS_ASSETS = [
  {
    id: 'craftpix-cyberpunk-icon-01-32x32',
    path: 'assets/processed/ui/craftpix-cyberpunk-icon-01-32x32.png',
  },
  {
    id: 'craftpix-cyberpunk-icon-08-32x32',
    path: 'assets/processed/ui/craftpix-cyberpunk-icon-08-32x32.png',
  },
  {
    id: 'craftpix-cyberpunk-icon-33-32x32',
    path: 'assets/processed/ui/craftpix-cyberpunk-icon-33-32x32.png',
  },
  {
    id: 'craftpix-undead-loot-icon-07-32x32',
    path: 'assets/processed/ui/craftpix-undead-loot-icon-07-32x32.png',
  },
  {
    id: 'craftpix-mineral-icon-01-32x32',
    path: 'assets/processed/ui/craftpix-mineral-icon-01-32x32.png',
  },
  {
    id: 'craftpix-mineral-icon-10-32x32',
    path: 'assets/processed/ui/craftpix-mineral-icon-10-32x32.png',
  },
] as const;
const EXPECTED_AMBIENT_ACTOR_WORLD_VISUALS = [
  {
    id: 'ambient-crumb-cafe-cat-visual',
    assetId: 'craftpix-street-cat-1-walk-48x48-sheet',
    path: 'assets/processed/characters/craftpix-street-cat-1-walk-48x48-sheet.png',
    targetId: 'ambient_crumb_cafe_cat',
    zoneId: FIRST_PLAYABLE_ZONE_ID,
  },
  {
    id: 'ambient-terrace-table-dog-visual',
    assetId: 'craftpix-street-dog-1-walk-48x48-sheet',
    path: 'assets/processed/characters/craftpix-street-dog-1-walk-48x48-sheet.png',
    targetId: 'ambient_terrace_table_dog',
    zoneId: FIRST_PLAYABLE_ZONE_ID,
  },
  {
    id: 'ambient-bois-night-hare-visual',
    assetId: 'craftpix-hunt-hare-walk-32x32-sheet',
    path: 'assets/processed/characters/craftpix-hunt-hare-walk-32x32-sheet.png',
    targetId: 'ambient_bois_night_hare',
    zoneId: BOIS_ZONE_ID,
  },
  {
    id: 'ambient-catacombes-tunnel-rat-visual',
    assetId: 'craftpix-street-rat-walk-32x32-sheet',
    path: 'assets/processed/characters/craftpix-street-rat-walk-32x32-sheet.png',
    targetId: 'ambient_catacombes_tunnel_rat',
    zoneId: CATACOMBES_ZONE_ID,
  },
  {
    id: 'ambient-marais-terrasse-cat-visual',
    assetId: 'craftpix-street-cat-1-walk-48x48-sheet',
    path: 'assets/processed/characters/craftpix-street-cat-1-walk-48x48-sheet.png',
    targetId: 'ambient_marais_terrasse_cat',
    zoneId: MARAIS_ZONE_ID,
  },
  {
    id: 'ambient-quais-grouse-auditor-visual',
    assetId: 'craftpix-hunt-black-grouse-flight-32x32-sheet',
    path: 'assets/processed/characters/craftpix-hunt-black-grouse-flight-32x32-sheet.png',
    targetId: 'ambient_quais_grouse_auditor',
    zoneId: RIVER_QUAIS_ZONE_ID,
  },
  {
    id: 'ambient-stalingrad-station-regular-visual',
    assetId: 'craftpix-stalingrad-station-regular-1-idle-128x128-sheet',
    path: 'assets/processed/characters/craftpix-stalingrad-station-regular-1-idle-128x128-sheet.png',
    targetId: 'ambient_stalingrad_station_regular',
    zoneId: STALINGRAD_ZONE_ID,
  },
  {
    id: 'ambient-ratp-checkpoint-rat-visual',
    assetId: 'craftpix-street-rat-walk-32x32-sheet',
    path: 'assets/processed/characters/craftpix-street-rat-walk-32x32-sheet.png',
    targetId: 'ambient_ratp_checkpoint_rat',
    zoneId: RATP_ZONE_ID,
  },
  {
    id: 'ambient-republique-route-dog-visual',
    assetId: 'craftpix-street-dog-1-walk-48x48-sheet',
    path: 'assets/processed/characters/craftpix-street-dog-1-walk-48x48-sheet.png',
    targetId: 'ambient_republique_route_dog',
    zoneId: REPUBLIQUE_ZONE_ID,
  },
] as const;
interface E2ePlayerVisualState {
  renderer: 'primitive' | 'sprite';
  assetId?: string;
  sourcePath?: string;
  textureKey?: string;
  approvedForProjectUse?: boolean;
  approvedForCommercialUse?: boolean;
}

interface E2eVisualAssetState {
  assetId: string;
  sourcePath: string;
  textureKey?: string;
  atlasId?: string;
  atlasFrameKey?: string;
  atlasImagePath?: string;
  atlasMetadataPath?: string;
  packId?: string;
  budgetGroup?: string;
  loadPhase?: string;
  fallbackReason?: string;
  loadSource?: 'atlas' | 'direct-png' | 'missing';
  loaded: boolean;
  approvedForProjectUse?: boolean;
  approvedForCommercialUse?: boolean;
}

interface E2eVisualAtlasState {
  atlasId: string;
  groupId: string;
  imagePath: string;
  metadataPath: string;
  packId?: string;
  budgetGroup?: string;
  loadPhase?: string;
  fallbackReason?: string;
  loaded: boolean;
  textureKey?: string;
}

interface E2eVisualPackState {
  packId: string;
  budgetGroup: string;
  loadPhase: string;
  spriteIds: readonly string[];
  atlasIds: readonly string[];
  zoneIds?: readonly string[];
  zoneKinds?: readonly string[];
  optional: boolean;
  loaded: boolean;
  loading: boolean;
  failedReason?: string;
}

interface E2eWorldVisualState {
  id: string;
  assetId: string;
  targetId: string;
  targetKind: 'zone' | 'interactable' | 'ambientActor';
  sourcePath: string;
  textureKey: string;
  atlasId?: string;
  atlasFrameKey?: string;
  packId?: string;
  budgetGroup?: string;
  loadPhase?: string;
  fallbackReason?: string;
  loadSource?: 'atlas' | 'direct-png' | 'missing';
  frame?: string;
  animation?: {
    frames: readonly string[];
    frameRate: number;
    reducedMotionFrame?: string;
    phaseOffsetMs: number;
    currentFrame: string;
    currentFrameIndex: number;
    reducedMotionActive: boolean;
  };
  approvedForProjectUse?: boolean;
  approvedForCommercialUse?: boolean;
}

interface E2eState {
  scene?: string;
  zoneId?: string;
  zoneKind?: string;
  playerVisual?: E2ePlayerVisualState;
  visualAssets?: E2eVisualAssetState[];
  visualAtlases?: E2eVisualAtlasState[];
  visualPacks?: E2eVisualPackState[];
  worldVisuals?: E2eWorldVisualState[];
  settings?: {
    reducedMotion: boolean;
  };
}

test.describe('external-only runtime visual asset wiring', () => {
  for (const viewport of [
    { height: 540, label: 'desktop', width: 960 },
    { height: 667, label: 'mobile-like', width: 375 },
  ] as const) {
    test(`uses approved player sprite art and imported runtime assets on ${viewport.label}`, async ({
      page,
    }) => {
      await page.setViewportSize({
        height: viewport.height,
        width: viewport.width,
      });
      const browserErrors = collectBrowserErrors(page);

      await gotoFreshE2ePage(page);
      const playerVisual = await waitForPlayerVisual(page);

      expect(playerVisual.renderer).toBe('sprite');
      expect(playerVisual.assetId).toBe(EXPECTED_PLAYER_ASSET_ID);
      expect(playerVisual.sourcePath).toBe(EXPECTED_PLAYER_ASSET_PATH);
      expect(playerVisual.approvedForProjectUse).toBe(true);
      expect(playerVisual.approvedForCommercialUse).toBe(false);
      expect(playerVisual.textureKey).toBe(EXPECTED_PLAYER_ASSET_ID);
      await expect
        .poll(
          async () =>
            (await readE2eState(page))?.visualPacks?.find(
              (pack) => pack.packId === 'player-motion-deferred',
            )?.loaded,
          {
            message: 'expected deferred player motion sheet to load',
            timeout: 5_000,
          },
        )
        .toBe(true);
      const importedAsset = await waitForVisualAssetRecord(
        page,
        EXPECTED_IMPORTED_ASSET_ID,
      );
      expect(importedAsset.sourcePath).toBe(EXPECTED_IMPORTED_ASSET_PATH);
      expect(importedAsset.loaded).toBe(false);
      expect(importedAsset.textureKey).toBeUndefined();
      expect(importedAsset.packId).toBe('nature-zone-visuals');
      expect(importedAsset.budgetGroup).toBe('nature');
      expect(importedAsset.loadPhase).toBe('zone-entry');
      expect(importedAsset.approvedForProjectUse).toBe(true);
      expect(importedAsset.approvedForCommercialUse).toBe(false);
      expect(
        await findVisualAsset(page, REJECTED_RUNTIME_ASSET_ID),
      ).toBeUndefined();
      expect(
        await findVisualAsset(page, RETIRED_GENERATED_PLAYER_ASSET_ID),
      ).toBeUndefined();
      expect(browserErrors).toEqual([]);
    });
  }
});

test.describe('UI atlas runtime loading', () => {
  test('loads UI group assets from the packed atlas with direct PNG fallback metadata', async ({
    page,
  }) => {
    const browserErrors = collectBrowserErrors(page);

    await gotoFreshE2ePage(page);
    const uiAtlas = await waitForVisualAtlas(page, EXPECTED_UI_ATLAS_ID);

    expect(uiAtlas.groupId).toBe('ui');
    expect(uiAtlas.imagePath).toBe(EXPECTED_UI_ATLAS_IMAGE_PATH);
    expect(uiAtlas.metadataPath).toBe(EXPECTED_UI_ATLAS_METADATA_PATH);
    expect(uiAtlas.textureKey).toBe(EXPECTED_UI_ATLAS_ID);

    for (const expectedAsset of EXPECTED_UI_ATLAS_ASSETS) {
      const visualAsset = await waitForVisualAsset(page, expectedAsset.id);

      expect(visualAsset.sourcePath).toBe(expectedAsset.path);
      expect(visualAsset.loadSource).toBe('atlas');
      expect(visualAsset.textureKey).toBe(EXPECTED_UI_ATLAS_ID);
      expect(visualAsset.atlasId).toBe(EXPECTED_UI_ATLAS_ID);
      expect(visualAsset.atlasFrameKey).toBe(expectedAsset.id);
      expect(visualAsset.atlasImagePath).toBe(EXPECTED_UI_ATLAS_IMAGE_PATH);
      expect(visualAsset.atlasMetadataPath).toBe(
        EXPECTED_UI_ATLAS_METADATA_PATH,
      );
      expect(visualAsset.approvedForProjectUse).toBe(true);
      expect(visualAsset.approvedForCommercialUse).toBe(true);
    }

    expect(browserErrors).toEqual([]);
  });
});

test.describe('Bois forest visual replacement pass', () => {
  for (const viewport of [
    { height: 540, label: 'desktop', width: 960 },
    { height: 667, label: 'mobile-like', width: 375 },
  ] as const) {
    test(`loads approved forest assets as zone visuals on ${viewport.label}`, async ({
      page,
    }) => {
      await page.setViewportSize({
        height: viewport.height,
        width: viewport.width,
      });
      const browserErrors = collectBrowserErrors(page);

      await gotoBoisE2ePage(page);

      for (const expectedAsset of EXPECTED_BOIS_FOREST_ASSETS) {
        const visualAsset = await waitForVisualAsset(page, expectedAsset.id);

        expect(visualAsset.sourcePath).toBe(expectedAsset.path);
        expect(visualAsset.textureKey).toBe(expectedAsset.id);
        expect(visualAsset.approvedForProjectUse).toBe(true);
        expect(visualAsset.approvedForCommercialUse).toBe(false);
      }

      for (const expectedAsset of EXPECTED_BOIS_CRAFTPIX_BATCH1_ASSETS) {
        const visualAsset = await waitForVisualAsset(page, expectedAsset.id);

        expect(visualAsset.sourcePath).toBe(expectedAsset.path);
        expect(visualAsset.textureKey).toBe(expectedAsset.id);
        expect(visualAsset.approvedForProjectUse).toBe(true);
        expect(visualAsset.approvedForCommercialUse).toBe(false);
      }

      const forestWorldVisuals = await waitForBoisForestWorldVisuals(page);

      expect(new Set(forestWorldVisuals.map((visual) => visual.assetId))).toEqual(
        new Set(EXPECTED_BOIS_FOREST_ASSETS.map((asset) => asset.id)),
      );
      expect(
        forestWorldVisuals.every(
          (visual) =>
            visual.targetKind === 'zone' &&
            visual.targetId === BOIS_ZONE_ID &&
            visual.textureKey === visual.assetId &&
            visual.approvedForProjectUse === true &&
            visual.approvedForCommercialUse === false,
        ),
      ).toBe(true);
      expect(await findVisualAsset(page, HELD_RUNTIME_ASSET_ID)).toBeUndefined();
      expect(
        await findVisualAsset(page, REJECTED_RUNTIME_ASSET_ID),
      ).toBeUndefined();
      expect(
        await findVisualAsset(page, GENERATED_BOIS_FALLBACK_ASSET_ID),
      ).toBeUndefined();
      expect(
        await findVisualAsset(page, HELD_CRAFTPIX_BATCH1_ASSET_ID),
      ).toBeUndefined();
      expect(browserErrors).toEqual([]);
    });
  }
});

test.describe('CraftPix batch1 decorative runtime slice', () => {
  test('loads approved Catacombes and Marais decorations while held sheets stay absent', async ({
    page,
  }) => {
    await page.setViewportSize({
      height: 540,
      width: 960,
    });
    const browserErrors = collectBrowserErrors(page);

    await gotoSavedZoneE2ePage(page, CATACOMBES_ZONE_ID, {
      x: 420,
      y: 440,
    });

    for (const expectedAsset of EXPECTED_CATACOMBES_CRAFTPIX_BATCH1_WORLD_VISUALS) {
      const visualAsset = await waitForVisualAsset(page, expectedAsset.id);

      expect(visualAsset.sourcePath).toBe(expectedAsset.path);
      expect(visualAsset.textureKey).toBe(expectedAsset.id);
      expect(visualAsset.approvedForProjectUse).toBe(true);
      expect(visualAsset.approvedForCommercialUse).toBe(false);
    }

    const catacombesWorldVisuals = await waitForWorldVisuals(
      page,
      EXPECTED_CATACOMBES_CRAFTPIX_BATCH1_WORLD_VISUALS,
    );

    expect(
      catacombesWorldVisuals.every(
        (visual) =>
          visual.targetKind === 'interactable' &&
          visual.textureKey === visual.assetId &&
          visual.approvedForProjectUse === true &&
          visual.approvedForCommercialUse === false,
      ),
    ).toBe(true);

    await gotoSavedZoneE2ePage(page, MARAIS_ZONE_ID, {
      x: 320,
      y: 430,
    });

    const maraisWorldVisuals = await waitForWorldVisuals(
      page,
      EXPECTED_MARAIS_CRAFTPIX_BATCH1_WORLD_VISUALS,
    );

    expect(maraisWorldVisuals).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          assetId: 'craftpix-glassblower-light-animation-sheet',
          frame: '0',
          targetId: 'prop_gallery_living_art_plinth',
          targetKind: 'interactable',
        }),
      ]),
    );
    expect(
      await findVisualAsset(page, HELD_CRAFTPIX_BATCH1_ASSET_ID),
    ).toBeUndefined();
    expect(
      await findVisualAsset(page, 'craftpix-bridges-topdown-tileset'),
    ).toBeUndefined();
    expect(browserErrors).toEqual([]);
  });
});

test.describe('CraftPix batch2 decorative runtime slice', () => {
  test('loads approved batch2 decorations as direct runtime PNGs while candidates stay absent', async ({
    page,
  }) => {
    await page.setViewportSize({
      height: 540,
      width: 960,
    });
    const browserErrors = collectBrowserErrors(page);

    await gotoBoisE2ePage(page);

    for (const expectedAsset of EXPECTED_BOIS_CRAFTPIX_BATCH2_WORLD_VISUALS) {
      const visualAsset = await waitForVisualAsset(page, expectedAsset.id);

      expect(visualAsset.sourcePath).toBe(expectedAsset.path);
      expect(visualAsset.loadSource).toBe('direct-png');
      expect(visualAsset.textureKey).toBe(expectedAsset.id);
      expect(visualAsset.atlasId).toBeUndefined();
      expect(visualAsset.atlasFrameKey).toBeUndefined();
      expect(visualAsset.approvedForProjectUse).toBe(true);
      expect(visualAsset.approvedForCommercialUse).toBe(false);
    }

    const boisBatch2WorldVisuals = await waitForWorldVisuals(
      page,
      EXPECTED_BOIS_CRAFTPIX_BATCH2_WORLD_VISUALS,
    );

    expect(
      boisBatch2WorldVisuals.every(
        (visual) =>
          visual.targetKind === 'zone' &&
          visual.targetId === BOIS_ZONE_ID &&
          visual.textureKey === visual.assetId &&
          visual.loadSource === 'direct-png' &&
          visual.approvedForProjectUse === true &&
          visual.approvedForCommercialUse === false,
      ),
    ).toBe(true);

    await gotoSavedZoneE2ePage(page, CATACOMBES_ZONE_ID, {
      x: 420,
      y: 440,
    });

    const catacombesBatch2WorldVisuals = await waitForWorldVisuals(
      page,
      EXPECTED_CATACOMBES_CRAFTPIX_BATCH2_WORLD_VISUALS,
    );

    expect(
      catacombesBatch2WorldVisuals.every(
        (visual) =>
          visual.textureKey === visual.assetId &&
          visual.loadSource === 'direct-png' &&
          visual.approvedForProjectUse === true &&
          visual.approvedForCommercialUse === false,
      ),
    ).toBe(true);

    for (const expectedVisual of EXPECTED_OTHER_CRAFTPIX_BATCH2_WORLD_VISUALS) {
      await gotoSavedZoneE2ePage(page, expectedVisual.zoneId, {
        x: 420,
        y: 440,
      });

      const worldVisuals = await waitForWorldVisuals(page, [expectedVisual]);
      expect(worldVisuals).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            assetId: expectedVisual.id,
            atlasId: undefined,
            atlasFrameKey: undefined,
            loadSource: 'direct-png',
            targetId: expectedVisual.targetId,
            textureKey: expectedVisual.id,
          }),
        ]),
      );
    }

    expect(
      await findVisualAsset(page, HELD_CRAFTPIX_BATCH2_ANIMAL_ASSET_ID),
    ).toBeUndefined();
    expect(
      await findVisualAsset(page, HELD_CRAFTPIX_BATCH2_ICON_ASSET_ID),
    ).toBeUndefined();
    expect(browserErrors).toEqual([]);
  });
});

test.describe('Animated ambient actor visual-theme slice', () => {
  test('loads one approved animated ambient actor for every playable quest zone', async ({
    page,
  }) => {
    await page.setViewportSize({
      height: 540,
      width: 960,
    });
    const browserErrors = collectBrowserErrors(page);
    const zoneIds = Array.from(
      new Set(EXPECTED_AMBIENT_ACTOR_WORLD_VISUALS.map((visual) => visual.zoneId)),
    );

    for (const zoneId of zoneIds) {
      await gotoSavedZoneE2ePage(page, zoneId, {
        x: 420,
        y: 440,
      });

      const expectedVisuals = EXPECTED_AMBIENT_ACTOR_WORLD_VISUALS.filter(
        (visual) => visual.zoneId === zoneId,
      );
      const ambientWorldVisuals = await waitForAmbientWorldVisuals(
        page,
        expectedVisuals,
      );

      for (const expectedVisual of expectedVisuals) {
        const visualAsset = await waitForVisualAsset(
          page,
          expectedVisual.assetId,
        );

        expect(visualAsset.sourcePath).toBe(expectedVisual.path);
        expect(visualAsset.loadSource).toBe('direct-png');
        expect(visualAsset.approvedForProjectUse).toBe(true);
        expect(visualAsset.approvedForCommercialUse).toBe(false);
      }

      expect(
        ambientWorldVisuals.every(
          (visual) =>
            visual.targetKind === 'ambientActor' &&
            visual.loadSource === 'direct-png' &&
            visual.approvedForProjectUse === true &&
            visual.approvedForCommercialUse === false &&
            Boolean(visual.animation) &&
            visual.animation!.frames.length > 1 &&
            visual.animation!.reducedMotionActive === false,
        ),
      ).toBe(true);
    }

    expect(browserErrors).toEqual([]);
  });

  test('freezes ambient actor animation frames when reduced motion is enabled', async ({
    page,
  }) => {
    await page.setViewportSize({
      height: 540,
      width: 960,
    });
    const browserErrors = collectBrowserErrors(page);

    await page.addInitScript((settingsKey) => {
      window.localStorage.setItem(
        settingsKey,
        JSON.stringify({
          schemaVersion: '0.1.0',
          kind: 'settings',
          controls: {
            keyboard: {},
          },
          volume: {
            master: 1,
            music: 1,
            ambience: 1,
            sfx: 1,
            ui: 1,
            voice: 1,
            muted: false,
          },
          subtitles: true,
          language: 'en',
          reducedMotion: true,
        }),
      );
    }, SETTINGS_STORAGE_KEY);
    await gotoSavedZoneE2ePage(page, STALINGRAD_ZONE_ID, {
      x: 604,
      y: 430,
    });

    const [stationRegular] = await waitForAmbientWorldVisuals(page, [
      EXPECTED_AMBIENT_ACTOR_WORLD_VISUALS.find(
        (visual) => visual.targetId === 'ambient_stalingrad_station_regular',
      )!,
    ]);

    expect((await readE2eState(page))?.settings?.reducedMotion).toBe(true);
    expect(stationRegular.animation?.reducedMotionActive).toBe(true);
    expect(stationRegular.animation?.currentFrame).toBe(
      stationRegular.animation?.reducedMotionFrame,
    );
    expect(stationRegular.frame).toBe(stationRegular.animation?.reducedMotionFrame);
    expect(browserErrors).toEqual([]);
  });
});

function collectBrowserErrors(page: Page): string[] {
  const browserErrors: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') {
      browserErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => {
    browserErrors.push(error.message);
  });

  return browserErrors;
}

async function gotoFreshE2ePage(page: Page): Promise<E2eState> {
  await page.addInitScript((saveKey) => {
    window.localStorage.removeItem(saveKey);
  }, SAVE_STORAGE_KEY);
  await page.goto('/?e2e=1');

  return waitForE2eState(page);
}

async function gotoBoisE2ePage(page: Page): Promise<E2eState> {
  const state = await gotoSavedZoneE2ePage(page, BOIS_ZONE_ID, {
    x: 312,
    y: 720,
  });

  expect(state.zoneKind).toBe('nature');

  return state;
}

async function gotoSavedZoneE2ePage(
  page: Page,
  zoneId: string,
  position: { readonly x: number; readonly y: number },
): Promise<E2eState> {
  await page.addInitScript(
    ({ position, saveKey, zoneId }) => {
      window.localStorage.setItem(
        saveKey,
        JSON.stringify({
          schemaVersion: '0.1.0',
          kind: 'save-file',
          saveId: `e2e_visuals_${zoneId}`,
          createdAt: '2026-06-23T00:00:00.000Z',
          updatedAt: '2026-06-23T00:00:00.000Z',
          player: {
            zoneId,
            position: { ...position, z: 0 },
            facing: 'east',
          },
          quests: [],
          world: {
            visitedZoneIds: ['rue_des_miettes', zoneId],
            flags: {},
            zoneStates: [
              {
                zoneId,
                collectedItemIds: [],
              },
            ],
          },
        }),
      );
    },
    {
      position,
      saveKey: SAVE_STORAGE_KEY,
      zoneId,
    },
  );
  await page.goto('/?e2e=1');
  await expect
    .poll(async () => (await readE2eState(page))?.zoneId, {
      message: `expected the game to load ${zoneId}`,
      timeout: 5_000,
    })
    .toBe(zoneId);

  const state = await waitForE2eState(page);

  return state;
}

async function waitForE2eState(page: Page): Promise<E2eState> {
  await expect
    .poll(async () => Boolean((await readE2eState(page))?.scene), {
      message: 'expected the game to publish e2e state',
      timeout: 5_000,
    })
    .toBe(true);

  const state = await readE2eState(page);
  if (!state) {
    throw new Error('Game did not publish e2e state.');
  }

  return state;
}

async function waitForPlayerVisual(
  page: Page,
): Promise<E2ePlayerVisualState> {
  await expect
    .poll(async () => (await readE2eState(page))?.playerVisual?.renderer, {
      message: 'expected the sprite player renderer to be active',
      timeout: 5_000,
    })
    .toBe('sprite');

  const playerVisual = (await readE2eState(page))?.playerVisual;
  if (!playerVisual) {
    throw new Error('Game did not publish player visual e2e state.');
  }

  return playerVisual;
}

async function waitForVisualAsset(
  page: Page,
  assetId: string,
): Promise<E2eVisualAssetState> {
  await expect
    .poll(async () => (await findVisualAsset(page, assetId))?.loaded, {
      message: `expected visual asset ${assetId} to be loaded`,
      timeout: 5_000,
    })
    .toBe(true);

  const visualAsset = await findVisualAsset(page, assetId);
  if (!visualAsset) {
    throw new Error(`Game did not publish visual asset ${assetId}.`);
  }

  return visualAsset;
}

async function waitForVisualAssetRecord(
  page: Page,
  assetId: string,
): Promise<E2eVisualAssetState> {
  await expect
    .poll(async () => Boolean(await findVisualAsset(page, assetId)), {
      message: `expected visual asset ${assetId} to be published`,
      timeout: 5_000,
    })
    .toBe(true);

  const visualAsset = await findVisualAsset(page, assetId);
  if (!visualAsset) {
    throw new Error(`Game did not publish visual asset ${assetId}.`);
  }

  return visualAsset;
}

async function waitForVisualAtlas(
  page: Page,
  atlasId: string,
): Promise<E2eVisualAtlasState> {
  await expect
    .poll(async () => (await findVisualAtlas(page, atlasId))?.loaded, {
      message: `expected visual atlas ${atlasId} to be loaded`,
      timeout: 5_000,
    })
    .toBe(true);

  const visualAtlas = await findVisualAtlas(page, atlasId);
  if (!visualAtlas) {
    throw new Error(`Game did not publish visual atlas ${atlasId}.`);
  }

  return visualAtlas;
}

async function waitForBoisForestWorldVisuals(
  page: Page,
): Promise<E2eWorldVisualState[]> {
  await expect
    .poll(async () => {
      const worldVisuals = (await readE2eState(page))?.worldVisuals ?? [];

      return EXPECTED_BOIS_FOREST_ASSETS.every((asset) =>
        worldVisuals.some(
          (visual) =>
            visual.assetId === asset.id &&
            visual.targetKind === 'zone' &&
            visual.targetId === BOIS_ZONE_ID,
        ),
      );
    }, {
      message: 'expected Bois forest world visuals to be created',
      timeout: 5_000,
    })
    .toBe(true);

  return ((await readE2eState(page))?.worldVisuals ?? []).filter(
    (visual) =>
      EXPECTED_BOIS_FOREST_ASSETS.some((asset) => asset.id === visual.assetId) &&
      visual.targetKind === 'zone' &&
      visual.targetId === BOIS_ZONE_ID,
  );
}

async function waitForWorldVisuals(
  page: Page,
  expectedAssets: readonly {
    readonly id: string;
    readonly path: string;
    readonly targetId: string;
  }[],
): Promise<E2eWorldVisualState[]> {
  await expect
    .poll(async () => {
      const worldVisuals = (await readE2eState(page))?.worldVisuals ?? [];

      return expectedAssets.every((asset) =>
        worldVisuals.some(
          (visual) =>
            visual.assetId === asset.id &&
            visual.sourcePath === asset.path &&
            visual.targetId === asset.targetId,
        ),
      );
    }, {
      message: 'expected CraftPix batch1 world visuals to be created',
      timeout: 5_000,
    })
    .toBe(true);

  return ((await readE2eState(page))?.worldVisuals ?? []).filter((visual) =>
    expectedAssets.some((asset) => asset.id === visual.assetId),
  );
}

async function waitForAmbientWorldVisuals(
  page: Page,
  expectedVisuals: readonly {
    readonly assetId: string;
    readonly id: string;
    readonly path: string;
    readonly targetId: string;
  }[],
): Promise<E2eWorldVisualState[]> {
  await expect
    .poll(async () => {
      const worldVisuals = (await readE2eState(page))?.worldVisuals ?? [];

      return expectedVisuals.every((expectedVisual) =>
        worldVisuals.some(
          (visual) =>
            visual.id === expectedVisual.id &&
            visual.assetId === expectedVisual.assetId &&
            visual.sourcePath === expectedVisual.path &&
            visual.targetKind === 'ambientActor' &&
            visual.targetId === expectedVisual.targetId &&
            Boolean(visual.animation),
        ),
      );
    }, {
      message: 'expected ambient actor world visuals to be created',
      timeout: 5_000,
    })
    .toBe(true);

  return ((await readE2eState(page))?.worldVisuals ?? []).filter((visual) =>
    expectedVisuals.some((expectedVisual) => expectedVisual.id === visual.id),
  );
}

async function findVisualAsset(
  page: Page,
  assetId: string,
): Promise<E2eVisualAssetState | undefined> {
  return (await readE2eState(page))?.visualAssets?.find(
    (asset) => asset.assetId === assetId,
  );
}

async function findVisualAtlas(
  page: Page,
  atlasId: string,
): Promise<E2eVisualAtlasState | undefined> {
  return (await readE2eState(page))?.visualAtlases?.find(
    (atlas) => atlas.atlasId === atlasId,
  );
}

async function readE2eState(page: Page): Promise<E2eState | undefined> {
  return page.evaluate((stateKey) => {
    return (window as unknown as Record<string, E2eState | undefined>)[
      stateKey
    ];
  }, DEBUG_STATE_KEY);
}

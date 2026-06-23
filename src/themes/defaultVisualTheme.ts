import { FIRST_PLAYABLE_CONTENT_PACK_ID } from '../content/firstPlayableIds';
import {
  loadVisualTheme,
  type VisualThemeManifest,
} from './visualTheme';
import craftpixHuntBlackGrouseFlightSheetUrl from '../../assets/processed/characters/craftpix-hunt-black-grouse-flight-32x32-sheet.png';
import craftpixHuntHareWalkSheetUrl from '../../assets/processed/characters/craftpix-hunt-hare-walk-32x32-sheet.png';
import craftpixStalingradStationRegular1IdleSheetUrl from '../../assets/processed/characters/craftpix-stalingrad-station-regular-1-idle-128x128-sheet.png';
import craftpixStreetCat1WalkSheetUrl from '../../assets/processed/characters/craftpix-street-cat-1-walk-48x48-sheet.png';
import craftpixStreetDog1WalkSheetUrl from '../../assets/processed/characters/craftpix-street-dog-1-walk-48x48-sheet.png';
import craftpixStreetRatWalkSheetUrl from '../../assets/processed/characters/craftpix-street-rat-walk-32x32-sheet.png';
import forestLeaves32x32SheetUrl from '../../assets/processed/props/bois-de-vincennes-forest-leaves-32x32-sheet.png';
import forestRocks124x124SheetUrl from '../../assets/processed/props/bois-de-vincennes-forest-rocks-124x124-sheet.png';
import forestTree1Url from '../../assets/processed/props/bois-de-vincennes-forest-tree-1.png';
import forestTree2Url from '../../assets/processed/props/bois-de-vincennes-forest-tree-2.png';
import forestTree3Url from '../../assets/processed/props/bois-de-vincennes-forest-tree-3.png';
import forestTileset32x32Url from '../../assets/processed/tilesets/bois-de-vincennes-forest-tileset-32x32.png';
import craftpixCrystalYellow3Url from '../../assets/processed/props/craftpix-crystal-yellow-3.png';
import craftpixRuinsBrownGray2Url from '../../assets/processed/props/craftpix-ruins-brown-gray-2.png';
import craftpixTopdownTreeBroken4Url from '../../assets/processed/props/craftpix-topdown-tree-broken-4.png';
import craftpixTopdownTreePlain2Url from '../../assets/processed/props/craftpix-topdown-tree-plain-2.png';
import craftpixUndeadBones6Url from '../../assets/processed/props/craftpix-undead-bones-6.png';
import craftpixGlassblowerLightAnimationSheetUrl from '../../assets/processed/vfx/craftpix-glassblower-light-animation-sheet.png';
import craftpixCaveCrystalBlueGreenUrl from '../../assets/processed/props/craftpix-cave-crystal-blue-green-32x32.png';
import craftpixCaveMushroom1LightUrl from '../../assets/processed/props/craftpix-cave-mushroom-1-light-32x32.png';
import craftpixCloudWhiteShape2Url from '../../assets/processed/backgrounds/craftpix-cloud-white-shape-2-144x33.png';
import craftpixForestChanterelles1Url from '../../assets/processed/props/craftpix-forest-chanterelles-1-32x32.png';
import craftpixGreenZoneBench1Url from '../../assets/processed/props/craftpix-green-zone-bench-1-45x22.png';
import craftpixGreenZoneBush17Url from '../../assets/processed/props/craftpix-green-zone-bush-17-50x25.png';
import craftpixGreenZoneStone6Url from '../../assets/processed/props/craftpix-green-zone-stone-6-70x44.png';
import craftpixLootEnvelopeUrl from '../../assets/processed/ui/craftpix-loot-envelope-32x32.png';
import craftpixTopdownBushPinkFlowersUrl from '../../assets/processed/props/craftpix-topdown-bush-pink-flowers-32x32.png';
import craftpixTopdownFern1Url from '../../assets/processed/props/craftpix-topdown-fern-1-32x32.png';
import uiAtlasMetadataUrl from '../../assets/atlases/paris_paper_cutout/ui-atlas.json?url';
import uiAtlasImageUrl from '../../assets/atlases/paris_paper_cutout/ui-atlas.png';
import tinyHeroJumpDustSheetUrl from '../../assets/processed/vfx/craftpix-tiny-hero-jump-dust-sheet.png';
import tinyHeroWalkDustSheetUrl from '../../assets/processed/vfx/craftpix-tiny-hero-walk-dust-sheet.png';

export const DEFAULT_VISUAL_THEME_ID = 'paris_paper_cutout';

const commercialApproved = {
  approvedForCommercialUse: true,
  approvedForProjectUse: true,
} as const;

const projectApprovedOnly = {
  approvedForCommercialUse: false,
  approvedForProjectUse: true,
} as const;

const uiAtlasId = 'ui-atlas';

function uiAtlasFrame(frameKey: string) {
  return {
    atlasId: uiAtlasId,
    frameKey,
  };
}

export const defaultVisualThemeManifest = {
  schemaVersion: '0.1.0',
  kind: 'visual-theme',
  id: DEFAULT_VISUAL_THEME_ID,
  version: '0.1.0',
  displayName: 'Paris Paper Cutout',
  assetRoot: 'assets/processed',
  atlases: [
    {
      id: uiAtlasId,
      groupId: 'ui',
      source: {
        imagePath: 'assets/atlases/paris_paper_cutout/ui-atlas.png',
        metadataPath: 'assets/atlases/paris_paper_cutout/ui-atlas.json',
        imageRuntimeUrl: uiAtlasImageUrl,
        metadataRuntimeUrl: uiAtlasMetadataUrl,
      },
    },
  ],
  supportedContentPackIds: [FIRST_PLAYABLE_CONTENT_PACK_ID],
  palette: {
    ink: '#1d2732',
    cream: '#fff8e8',
    gold: '#f0cf72',
    slate: '#354148',
    terraceRed: '#b84d45',
    parkGreen: '#8ab48f',
  },
  uiSkin: {
    fontFamilies: {
      body: 'Arial, Helvetica, sans-serif',
      heading: 'Arial, Helvetica, sans-serif',
      dialogue: 'Arial, Helvetica, sans-serif',
    },
    colors: {
      panel: '#1d2732',
      panelText: '#fff8e8',
      promptPanel: '#fff8e8',
      promptText: '#1d2732',
      accent: '#f0cf72',
      overlayBackdrop: '#111820',
      overlayPanel: '#fff8e8',
      overlayText: '#354148',
      panelBorder: '#f0cf72',
      panelShadow: '#111820',
      panelHighlight: '#ffffff',
      slotFill: '#2a3540',
      slotActive: '#d6a94f',
      disabledText: '#8a958f',
    },
    borderRadius: 4,
    borderWidth: 2,
    panelPadding: 12,
    pixelCornerSize: 3,
    shadowOffset: {
      x: 3,
      y: 4,
    },
  },
  sprites: [
    {
      id: 'bois-de-vincennes-forest-tileset-32x32',
      source: {
        path: 'tilesets/bois-de-vincennes-forest-tileset-32x32.png',
        mimeType: 'image/png',
        runtimeUrl: forestTileset32x32Url,
      },
      size: {
        width: 320,
        height: 320,
      },
      frameSize: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'bois-de-vincennes-forest-rocks-124x124-sheet',
      source: {
        path: 'props/bois-de-vincennes-forest-rocks-124x124-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: forestRocks124x124SheetUrl,
      },
      size: {
        width: 124,
        height: 124,
      },
      frameSize: {
        width: 124,
        height: 124,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'bois-de-vincennes-forest-leaves-32x32-sheet',
      source: {
        path: 'props/bois-de-vincennes-forest-leaves-32x32-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: forestLeaves32x32SheetUrl,
      },
      size: {
        width: 128,
        height: 128,
      },
      frameSize: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'bois-de-vincennes-forest-tree-1',
      source: {
        path: 'props/bois-de-vincennes-forest-tree-1.png',
        mimeType: 'image/png',
        runtimeUrl: forestTree1Url,
      },
      size: {
        width: 48,
        height: 80,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'bois-de-vincennes-forest-tree-2',
      source: {
        path: 'props/bois-de-vincennes-forest-tree-2.png',
        mimeType: 'image/png',
        runtimeUrl: forestTree2Url,
      },
      size: {
        width: 64,
        height: 70,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'bois-de-vincennes-forest-tree-3',
      source: {
        path: 'props/bois-de-vincennes-forest-tree-3.png',
        mimeType: 'image/png',
        runtimeUrl: forestTree3Url,
      },
      size: {
        width: 48,
        height: 64,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-topdown-tree-plain-2',
      source: {
        path: 'props/craftpix-topdown-tree-plain-2.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixTopdownTreePlain2Url,
      },
      size: {
        width: 64,
        height: 64,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-topdown-tree-broken-4',
      source: {
        path: 'props/craftpix-topdown-tree-broken-4.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixTopdownTreeBroken4Url,
      },
      size: {
        width: 64,
        height: 64,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-undead-bones-6',
      source: {
        path: 'props/craftpix-undead-bones-6.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixUndeadBones6Url,
      },
      size: {
        width: 64,
        height: 64,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-crystal-yellow-3',
      source: {
        path: 'props/craftpix-crystal-yellow-3.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixCrystalYellow3Url,
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-ruins-brown-gray-2',
      source: {
        path: 'props/craftpix-ruins-brown-gray-2.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixRuinsBrownGray2Url,
      },
      size: {
        width: 80,
        height: 80,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-glassblower-light-animation-sheet',
      source: {
        path: 'vfx/craftpix-glassblower-light-animation-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixGlassblowerLightAnimationSheetUrl,
      },
      size: {
        width: 128,
        height: 288,
      },
      frameSize: {
        width: 128,
        height: 48,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-cyberpunk-icon-01-32x32',
      atlas: uiAtlasFrame('craftpix-cyberpunk-icon-01-32x32'),
      source: {
        path: 'ui/craftpix-cyberpunk-icon-01-32x32.png',
        mimeType: 'image/png',
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: commercialApproved,
    },
    {
      id: 'craftpix-cyberpunk-icon-08-32x32',
      atlas: uiAtlasFrame('craftpix-cyberpunk-icon-08-32x32'),
      source: {
        path: 'ui/craftpix-cyberpunk-icon-08-32x32.png',
        mimeType: 'image/png',
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: commercialApproved,
    },
    {
      id: 'craftpix-cyberpunk-icon-33-32x32',
      atlas: uiAtlasFrame('craftpix-cyberpunk-icon-33-32x32'),
      source: {
        path: 'ui/craftpix-cyberpunk-icon-33-32x32.png',
        mimeType: 'image/png',
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: commercialApproved,
    },
    {
      id: 'craftpix-undead-loot-icon-07-32x32',
      atlas: uiAtlasFrame('craftpix-undead-loot-icon-07-32x32'),
      source: {
        path: 'ui/craftpix-undead-loot-icon-07-32x32.png',
        mimeType: 'image/png',
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: commercialApproved,
    },
    {
      id: 'craftpix-mineral-icon-01-32x32',
      atlas: uiAtlasFrame('craftpix-mineral-icon-01-32x32'),
      source: {
        path: 'ui/craftpix-mineral-icon-01-32x32.png',
        mimeType: 'image/png',
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: commercialApproved,
    },
    {
      id: 'craftpix-mineral-icon-10-32x32',
      atlas: uiAtlasFrame('craftpix-mineral-icon-10-32x32'),
      source: {
        path: 'ui/craftpix-mineral-icon-10-32x32.png',
        mimeType: 'image/png',
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: commercialApproved,
    },
    {
      id: 'craftpix-tiny-hero-walk-dust-sheet',
      source: {
        path: 'vfx/craftpix-tiny-hero-walk-dust-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: tinyHeroWalkDustSheetUrl,
      },
      size: {
        width: 192,
        height: 32,
      },
      frameSize: {
        width: 32,
        height: 32,
      },
      approval: commercialApproved,
    },
    {
      id: 'craftpix-tiny-hero-jump-dust-sheet',
      source: {
        path: 'vfx/craftpix-tiny-hero-jump-dust-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: tinyHeroJumpDustSheetUrl,
      },
      size: {
        width: 160,
        height: 32,
      },
      frameSize: {
        width: 32,
        height: 32,
      },
      approval: commercialApproved,
    },
    {
      id: 'craftpix-hunt-hare-walk-32x32-sheet',
      source: {
        path: 'characters/craftpix-hunt-hare-walk-32x32-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixHuntHareWalkSheetUrl,
      },
      size: {
        width: 160,
        height: 128,
      },
      frameSize: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-hunt-black-grouse-flight-32x32-sheet',
      source: {
        path: 'characters/craftpix-hunt-black-grouse-flight-32x32-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixHuntBlackGrouseFlightSheetUrl,
      },
      size: {
        width: 192,
        height: 128,
      },
      frameSize: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-street-rat-walk-32x32-sheet',
      source: {
        path: 'characters/craftpix-street-rat-walk-32x32-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixStreetRatWalkSheetUrl,
      },
      size: {
        width: 128,
        height: 32,
      },
      frameSize: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-street-cat-1-walk-48x48-sheet',
      source: {
        path: 'characters/craftpix-street-cat-1-walk-48x48-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixStreetCat1WalkSheetUrl,
      },
      size: {
        width: 288,
        height: 48,
      },
      frameSize: {
        width: 48,
        height: 48,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-street-dog-1-walk-48x48-sheet',
      source: {
        path: 'characters/craftpix-street-dog-1-walk-48x48-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixStreetDog1WalkSheetUrl,
      },
      size: {
        width: 288,
        height: 48,
      },
      frameSize: {
        width: 48,
        height: 48,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-stalingrad-station-regular-1-idle-128x128-sheet',
      source: {
        path: 'characters/craftpix-stalingrad-station-regular-1-idle-128x128-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixStalingradStationRegular1IdleSheetUrl,
      },
      size: {
        width: 768,
        height: 128,
      },
      frameSize: {
        width: 128,
        height: 128,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-green-zone-bush-17-50x25',
      source: {
        path: 'props/craftpix-green-zone-bush-17-50x25.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixGreenZoneBush17Url,
      },
      size: {
        width: 50,
        height: 25,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-topdown-bush-pink-flowers-32x32',
      source: {
        path: 'props/craftpix-topdown-bush-pink-flowers-32x32.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixTopdownBushPinkFlowersUrl,
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-topdown-fern-1-32x32',
      source: {
        path: 'props/craftpix-topdown-fern-1-32x32.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixTopdownFern1Url,
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-green-zone-stone-6-70x44',
      source: {
        path: 'props/craftpix-green-zone-stone-6-70x44.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixGreenZoneStone6Url,
      },
      size: {
        width: 70,
        height: 44,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-forest-chanterelles-1-32x32',
      source: {
        path: 'props/craftpix-forest-chanterelles-1-32x32.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixForestChanterelles1Url,
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-cave-crystal-blue-green-32x32',
      source: {
        path: 'props/craftpix-cave-crystal-blue-green-32x32.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixCaveCrystalBlueGreenUrl,
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-cave-mushroom-1-light-32x32',
      source: {
        path: 'props/craftpix-cave-mushroom-1-light-32x32.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixCaveMushroom1LightUrl,
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-green-zone-bench-1-45x22',
      source: {
        path: 'props/craftpix-green-zone-bench-1-45x22.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixGreenZoneBench1Url,
      },
      size: {
        width: 45,
        height: 22,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-cloud-white-shape-2-144x33',
      source: {
        path: 'backgrounds/craftpix-cloud-white-shape-2-144x33.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixCloudWhiteShape2Url,
      },
      size: {
        width: 144,
        height: 33,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-loot-envelope-32x32',
      source: {
        path: 'ui/craftpix-loot-envelope-32x32.png',
        mimeType: 'image/png',
        runtimeUrl: craftpixLootEnvelopeUrl,
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
  ],
  worldSprites: [
    {
      id: 'bois-night-tree-1',
      assetId: 'bois-de-vincennes-forest-tree-1',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 180,
        y: 286,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 1.75,
      alpha: 0.94,
      depthOffset: -28,
    },
    {
      id: 'bois-night-tree-3-west',
      assetId: 'bois-de-vincennes-forest-tree-3',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 86,
        y: 706,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 1.65,
      alpha: 0.92,
      depthOffset: -34,
    },
    {
      id: 'bois-night-tree-2',
      assetId: 'bois-de-vincennes-forest-tree-2',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 1384,
        y: 310,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 1.7,
      alpha: 0.9,
      depthOffset: -30,
    },
    {
      id: 'bois-night-tree-3-east',
      assetId: 'bois-de-vincennes-forest-tree-3',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 1296,
        y: 812,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 1.5,
      alpha: 0.86,
      depthOffset: -32,
    },
    {
      id: 'bois-night-rocks-lake-edge',
      assetId: 'bois-de-vincennes-forest-rocks-124x124-sheet',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 1106,
        y: 624,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.72,
      alpha: 0.86,
      depthOffset: -12,
      frame: 0,
    },
    {
      id: 'bois-night-leaves-service-path',
      assetId: 'bois-de-vincennes-forest-leaves-32x32-sheet',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 286,
        y: 678,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.5,
      alpha: 0.82,
      depthOffset: -4,
      frame: 0,
    },
    {
      id: 'bois-night-leaves-lake-path',
      assetId: 'bois-de-vincennes-forest-leaves-32x32-sheet',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 1172,
        y: 560,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.35,
      alpha: 0.8,
      depthOffset: -4,
      frame: 1,
    },
    {
      id: 'bois-night-forest-tile-service-path',
      assetId: 'bois-de-vincennes-forest-tileset-32x32',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 332,
        y: 724,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.45,
      alpha: 0.74,
      depthOffset: -5,
      frame: 0,
    },
    {
      id: 'bois-night-forest-tile-grate-path',
      assetId: 'bois-de-vincennes-forest-tileset-32x32',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 1226,
        y: 256,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.35,
      alpha: 0.68,
      depthOffset: -6,
      frame: 1,
    },
    {
      id: 'bois-night-craftpix-plain-tree',
      assetId: 'craftpix-topdown-tree-plain-2',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 548,
        y: 318,
      },
      origin: {
        x: 0.5,
        y: 0.86,
      },
      scale: 1.2,
      alpha: 0.9,
      depthOffset: -18,
    },
    {
      id: 'bois-night-craftpix-broken-tree',
      assetId: 'craftpix-topdown-tree-broken-4',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 448,
        y: 812,
      },
      origin: {
        x: 0.5,
        y: 0.86,
      },
      scale: 1.15,
      alpha: 0.78,
      depthOffset: -14,
    },
    {
      id: 'bois-night-batch2-low-bush',
      assetId: 'craftpix-green-zone-bush-17-50x25',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 704,
        y: 768,
      },
      origin: {
        x: 0.5,
        y: 0.74,
      },
      scale: 1.45,
      alpha: 0.9,
      depthOffset: -4,
    },
    {
      id: 'bois-night-batch2-flower-bush',
      assetId: 'craftpix-topdown-bush-pink-flowers-32x32',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 1016,
        y: 612,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.32,
      alpha: 0.86,
      depthOffset: -5,
    },
    {
      id: 'bois-night-batch2-fern',
      assetId: 'craftpix-topdown-fern-1-32x32',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 214,
        y: 616,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.35,
      alpha: 0.82,
      depthOffset: -5,
    },
    {
      id: 'bois-night-batch2-small-rock',
      assetId: 'craftpix-green-zone-stone-6-70x44',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 1088,
        y: 578,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.18,
      alpha: 0.8,
      depthOffset: -6,
    },
    {
      id: 'bois-night-batch2-chanterelles',
      assetId: 'craftpix-forest-chanterelles-1-32x32',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 536,
        y: 706,
      },
      origin: {
        x: 0.5,
        y: 0.7,
      },
      scale: 1.18,
      alpha: 0.82,
      depthOffset: -5,
    },
    {
      id: 'bois-night-batch2-soft-cloud',
      assetId: 'craftpix-cloud-white-shape-2-144x33',
      target: {
        kind: 'zone',
        id: 'bois_vincennes_night_clearing',
      },
      position: {
        x: 1008,
        y: 124,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.18,
      alpha: 0.42,
      depthOffset: -132,
    },
    {
      id: 'catacombes-craftpix-bone-alcove',
      assetId: 'craftpix-undead-bones-6',
      target: {
        kind: 'interactable',
        id: 'prop_catacombes_echo_skull_alcove',
      },
      position: {
        x: -22,
        y: -8,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.8,
      alpha: 0.9,
      depthOffset: 2,
    },
    {
      id: 'catacombes-craftpix-candle-glow',
      assetId: 'craftpix-crystal-yellow-3',
      target: {
        kind: 'interactable',
        id: 'prop_catacombes_loose_candles',
      },
      position: {
        x: 18,
        y: -10,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.15,
      alpha: 0.88,
      depthOffset: 2,
    },
    {
      id: 'catacombes-batch2-blue-crystal',
      assetId: 'craftpix-cave-crystal-blue-green-32x32',
      target: {
        kind: 'interactable',
        id: 'prop_catacombes_loose_candles',
      },
      position: {
        x: -18,
        y: -10,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.92,
      alpha: 0.72,
      depthOffset: 1,
    },
    {
      id: 'catacombes-batch2-mushroom-corner',
      assetId: 'craftpix-cave-mushroom-1-light-32x32',
      target: {
        kind: 'zone',
        id: 'catacombes_service_tunnels',
      },
      position: {
        x: 344,
        y: 522,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.04,
      alpha: 0.74,
      depthOffset: -5,
    },
    {
      id: 'catacombes-batch2-cave-rock-corner',
      assetId: 'craftpix-green-zone-stone-6-70x44',
      target: {
        kind: 'zone',
        id: 'catacombes_service_tunnels',
      },
      position: {
        x: 194,
        y: 536,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.78,
      alpha: 0.7,
      depthOffset: -6,
    },
    {
      id: 'marais-craftpix-plinth-warm-light',
      assetId: 'craftpix-glassblower-light-animation-sheet',
      target: {
        kind: 'interactable',
        id: 'prop_gallery_living_art_plinth',
      },
      position: {
        x: 0,
        y: -58,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.46,
      alpha: 0.82,
      depthOffset: -2,
      frame: 0,
    },
    {
      id: 'marais-batch2-gallery-envelope',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'interactable',
        id: 'prop_gallery_living_art_plinth',
      },
      position: {
        x: 42,
        y: -18,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.92,
      alpha: 0.86,
      depthOffset: 1,
    },
    {
      id: 'quais-batch2-promenade-bench',
      assetId: 'craftpix-green-zone-bench-1-45x22',
      target: {
        kind: 'zone',
        id: 'zone_quais_fanfare_bouquinistes',
      },
      position: {
        x: 746,
        y: 464,
      },
      origin: {
        x: 0.5,
        y: 0.64,
      },
      scale: 2.1,
      alpha: 0.86,
      depthOffset: -7,
    },
    {
      id: 'republique-craftpix-rubble-corner',
      assetId: 'craftpix-ruins-brown-gray-2',
      target: {
        kind: 'zone',
        id: 'place_republique_strike',
      },
      position: {
        x: 872,
        y: 662,
      },
      origin: {
        x: 0.5,
        y: 0.74,
      },
      scale: 0.78,
      alpha: 0.82,
      depthOffset: -8,
    },
    {
      id: 'republique-batch2-envelope-signal',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'place_republique_strike',
      },
      position: {
        x: 966,
        y: 548,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.04,
      alpha: 0.9,
      depthOffset: -2,
    },
    {
      id: 'catacombes-bone-permit-icon',
      assetId: 'craftpix-undead-loot-icon-07-32x32',
      target: {
        kind: 'interactable',
        id: 'item_bone_permit_fragment',
      },
      position: {
        x: 0,
        y: -8,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.15,
      depthOffset: 3,
    },
    {
      id: 'stalingrad-route-scrap-icon',
      assetId: 'craftpix-cyberpunk-icon-33-32x32',
      target: {
        kind: 'interactable',
        id: 'item_stalingrad_route_scrap',
      },
      position: {
        x: 0,
        y: -8,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.1,
      depthOffset: 3,
    },
    {
      id: 'ratp-decoy-ticket-icon',
      assetId: 'craftpix-cyberpunk-icon-01-32x32',
      target: {
        kind: 'interactable',
        id: 'item_metro_decoy_ticket',
      },
      position: {
        x: 0,
        y: -8,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.1,
      depthOffset: 3,
    },
    {
      id: 'ambient-crumb-cafe-cat-visual',
      assetId: 'craftpix-street-cat-1-walk-48x48-sheet',
      target: {
        kind: 'ambientActor',
        id: 'ambient_crumb_cafe_cat',
      },
      position: {
        x: 0,
        y: 0,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 0.82,
      alpha: 0.9,
      depthOffset: -2,
      animation: {
        frames: [0, 1, 2, 3, 4, 5],
        frameRate: 7,
        reducedMotionFrame: 0,
        phaseOffsetMs: 120,
      },
    },
    {
      id: 'ambient-terrace-table-dog-visual',
      assetId: 'craftpix-street-dog-1-walk-48x48-sheet',
      target: {
        kind: 'ambientActor',
        id: 'ambient_terrace_table_dog',
      },
      position: {
        x: 0,
        y: 0,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 0.8,
      alpha: 0.88,
      depthOffset: -2,
      animation: {
        frames: [0, 1, 2, 3, 4, 5],
        frameRate: 6,
        reducedMotionFrame: 1,
        phaseOffsetMs: 260,
      },
    },
    {
      id: 'ambient-bois-night-hare-visual',
      assetId: 'craftpix-hunt-hare-walk-32x32-sheet',
      target: {
        kind: 'ambientActor',
        id: 'ambient_bois_night_hare',
      },
      position: {
        x: 0,
        y: 0,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 1.12,
      alpha: 0.86,
      depthOffset: -3,
      animation: {
        frames: [0, 1, 2, 3, 4],
        frameRate: 6,
        reducedMotionFrame: 0,
        phaseOffsetMs: 80,
      },
    },
    {
      id: 'ambient-catacombes-tunnel-rat-visual',
      assetId: 'craftpix-street-rat-walk-32x32-sheet',
      target: {
        kind: 'ambientActor',
        id: 'ambient_catacombes_tunnel_rat',
      },
      position: {
        x: 0,
        y: 0,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 0.9,
      alpha: 0.78,
      depthOffset: -2,
      animation: {
        frames: [0, 1, 2, 3],
        frameRate: 5,
        reducedMotionFrame: 0,
        phaseOffsetMs: 180,
      },
    },
    {
      id: 'ambient-marais-terrasse-cat-visual',
      assetId: 'craftpix-street-cat-1-walk-48x48-sheet',
      target: {
        kind: 'ambientActor',
        id: 'ambient_marais_terrasse_cat',
      },
      position: {
        x: 0,
        y: 0,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 0.84,
      alpha: 0.9,
      depthOffset: -2,
      animation: {
        frames: [0, 1, 2, 3, 4, 5],
        frameRate: 7,
        reducedMotionFrame: 0,
        phaseOffsetMs: 360,
      },
    },
    {
      id: 'ambient-quais-grouse-auditor-visual',
      assetId: 'craftpix-hunt-black-grouse-flight-32x32-sheet',
      target: {
        kind: 'ambientActor',
        id: 'ambient_quais_grouse_auditor',
      },
      position: {
        x: 0,
        y: 0,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 1.08,
      alpha: 0.82,
      depthOffset: -4,
      animation: {
        frames: [0, 1, 2, 3, 4, 5],
        frameRate: 8,
        reducedMotionFrame: 0,
        phaseOffsetMs: 40,
      },
    },
    {
      id: 'ambient-stalingrad-station-regular-visual',
      assetId: 'craftpix-stalingrad-station-regular-1-idle-128x128-sheet',
      target: {
        kind: 'ambientActor',
        id: 'ambient_stalingrad_station_regular',
      },
      position: {
        x: 0,
        y: 0,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.38,
      alpha: 0.86,
      depthOffset: -2,
      animation: {
        frames: [0, 1, 2, 3, 4, 5],
        frameRate: 5,
        reducedMotionFrame: 0,
        phaseOffsetMs: 220,
      },
    },
    {
      id: 'ambient-ratp-checkpoint-rat-visual',
      assetId: 'craftpix-street-rat-walk-32x32-sheet',
      target: {
        kind: 'ambientActor',
        id: 'ambient_ratp_checkpoint_rat',
      },
      position: {
        x: 0,
        y: 0,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 0.86,
      alpha: 0.8,
      depthOffset: -2,
      animation: {
        frames: [0, 1, 2, 3],
        frameRate: 5,
        reducedMotionFrame: 0,
        phaseOffsetMs: 440,
      },
    },
    {
      id: 'ambient-republique-route-dog-visual',
      assetId: 'craftpix-street-dog-1-walk-48x48-sheet',
      target: {
        kind: 'ambientActor',
        id: 'ambient_republique_route_dog',
      },
      position: {
        x: 0,
        y: 0,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 0.78,
      alpha: 0.86,
      depthOffset: -2,
      animation: {
        frames: [0, 1, 2, 3, 4, 5],
        frameRate: 6,
        reducedMotionFrame: 1,
        phaseOffsetMs: 520,
      },
    },
  ],
  scene: {
    backgroundColor: '#6a897f',
    groundColor: '#789383',
    streetColor: '#6f7480',
    streetEdgeColor: '#424b58',
    grassColor: '#8ab48f',
    interactionRingColor: '#ffffff',
  },
  player: {
    shadowColor: '#26313a',
    bodyColor: '#87909b',
    headColor: '#a9b1bb',
    wingColor: '#697482',
    wingHopColor: '#596879',
    beakColor: '#e0a23a',
    eyeColor: '#111820',
    legColor: '#2d2527',
    beretColor: '#2d2b38',
  },
  pixelArt: {
    pixelGrid: {
      virtualPixelSize: 3,
      tileSize: 16,
      snapToGrid: true,
    },
    outline: {
      color: '#1d2732',
      highlightColor: '#fff8e8',
      width: 2,
      interactiveWidth: 3,
    },
    shadow: {
      color: '#111820',
      alpha: 0.42,
      offsetX: 2,
      offsetY: 4,
      scale: 0.78,
    },
    zones: {
      city: {
        palette: {
          background: '#6a897f',
          ground: '#789383',
          midtone: '#6f7480',
          shadow: '#424b58',
          highlight: '#fff8e8',
          accent: '#f0cf72',
        },
        detail: {
          backgroundLayerCount: 3,
          propDensity: 0.72,
          textureDensity: 0.58,
          atmosphericDepth: 0.44,
          foregroundContrast: 0.64,
        },
      },
      metro: {
        palette: {
          background: '#1d2732',
          ground: '#303946',
          midtone: '#4e5968',
          shadow: '#111820',
          highlight: '#e7dfc5',
          accent: '#d6a94f',
        },
        detail: {
          backgroundLayerCount: 4,
          propDensity: 0.66,
          textureDensity: 0.7,
          atmosphericDepth: 0.62,
          foregroundContrast: 0.76,
        },
      },
      restaurant: {
        palette: {
          background: '#8d4a36',
          ground: '#d8a866',
          midtone: '#b84d45',
          shadow: '#5a2f2d',
          highlight: '#ffe0a3',
          accent: '#2f6f66',
        },
        detail: {
          backgroundLayerCount: 2,
          propDensity: 0.82,
          textureDensity: 0.5,
          atmosphericDepth: 0.32,
          foregroundContrast: 0.58,
        },
      },
      nature: {
        palette: {
          background: '#5f8f79',
          ground: '#8ab48f',
          midtone: '#4f7f72',
          shadow: '#2f4f45',
          highlight: '#dbe8b8',
          accent: '#d67e50',
        },
        detail: {
          backgroundLayerCount: 5,
          propDensity: 0.74,
          textureDensity: 0.64,
          atmosphericDepth: 0.7,
          foregroundContrast: 0.54,
        },
      },
    },
  },
} as const satisfies VisualThemeManifest;

export const defaultVisualTheme = loadVisualTheme(defaultVisualThemeManifest);

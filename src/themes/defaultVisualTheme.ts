import { FIRST_PLAYABLE_CONTENT_PACK_ID } from '../content/firstPlayableIds';
import {
  loadVisualTheme,
  type VisualThemeManifest,
} from './visualTheme';
import playerAttackSword64x64SheetUrl from '../../assets/processed/characters/player-attack-sword-64x64-sheet.png';
import playerIdle32x48Url from '../../assets/processed/characters/player-idle-32x48.png';
import playerRun32x48SheetUrl from '../../assets/processed/characters/player-run-32x48-sheet.png';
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
import uiAtlasMetadataUrl from '../../assets/atlases/paris_paper_cutout/ui-atlas.json?url';
import uiAtlasImageUrl from '../../assets/atlases/paris_paper_cutout/ui-atlas.png';
import cyberpunkIcon01Url from '../../assets/processed/ui/craftpix-cyberpunk-icon-01-32x32.png';
import cyberpunkIcon08Url from '../../assets/processed/ui/craftpix-cyberpunk-icon-08-32x32.png';
import cyberpunkIcon33Url from '../../assets/processed/ui/craftpix-cyberpunk-icon-33-32x32.png';
import mineralIcon01Url from '../../assets/processed/ui/craftpix-mineral-icon-01-32x32.png';
import mineralIcon10Url from '../../assets/processed/ui/craftpix-mineral-icon-10-32x32.png';
import undeadLootIcon07Url from '../../assets/processed/ui/craftpix-undead-loot-icon-07-32x32.png';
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
      id: 'player-idle-32x48',
      source: {
        path: 'characters/player-idle-32x48.png',
        mimeType: 'image/png',
        runtimeUrl: playerIdle32x48Url,
      },
      size: {
        width: 32,
        height: 48,
      },
      approval: commercialApproved,
    },
    {
      id: 'player-run-32x48-sheet',
      source: {
        path: 'characters/player-run-32x48-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: playerRun32x48SheetUrl,
      },
      size: {
        width: 192,
        height: 48,
      },
      frameSize: {
        width: 32,
        height: 48,
      },
      approval: commercialApproved,
    },
    {
      id: 'player-attack-sword-64x64-sheet',
      source: {
        path: 'characters/player-attack-sword-64x64-sheet.png',
        mimeType: 'image/png',
        runtimeUrl: playerAttackSword64x64SheetUrl,
      },
      size: {
        width: 256,
        height: 64,
      },
      frameSize: {
        width: 64,
        height: 64,
      },
      approval: commercialApproved,
    },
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
        runtimeUrl: cyberpunkIcon01Url,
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
        runtimeUrl: cyberpunkIcon08Url,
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
        runtimeUrl: cyberpunkIcon33Url,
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
        runtimeUrl: undeadLootIcon07Url,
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
        runtimeUrl: mineralIcon01Url,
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
        runtimeUrl: mineralIcon10Url,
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

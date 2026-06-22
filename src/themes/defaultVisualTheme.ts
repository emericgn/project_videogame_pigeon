import { FIRST_PLAYABLE_CONTENT_PACK_ID } from '../content/firstPlayableIds';
import {
  loadVisualTheme,
  type VisualThemeManifest,
} from './visualTheme';
import playerAttackSword64x64SheetUrl from '../../assets/processed/characters/player-attack-sword-64x64-sheet.png';
import playerIdle32x48Url from '../../assets/processed/characters/player-idle-32x48.png';
import playerRun32x48SheetUrl from '../../assets/processed/characters/player-run-32x48-sheet.png';

export const DEFAULT_VISUAL_THEME_ID = 'paris_paper_cutout';

export const defaultVisualThemeManifest = {
  schemaVersion: '0.1.0',
  kind: 'visual-theme',
  id: DEFAULT_VISUAL_THEME_ID,
  version: '0.1.0',
  displayName: 'Paris Paper Cutout',
  assetRoot: 'assets/processed',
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

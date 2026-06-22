import { FIRST_PLAYABLE_CONTENT_PACK_ID } from '../content/firstPlayableIds';
import {
  loadVisualTheme,
  type VisualThemeManifest,
} from './visualTheme';

export const DEFAULT_VISUAL_THEME_ID = 'paris_paper_cutout';

export const defaultVisualThemeManifest = {
  schemaVersion: '0.1.0',
  kind: 'visual-theme',
  id: DEFAULT_VISUAL_THEME_ID,
  version: '0.1.0',
  displayName: 'Paris Paper Cutout',
  assetRoot: 'themes/paris-paper-cutout',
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
    },
    borderRadius: 4,
  },
  sprites: [
    {
      id: 'pigeon_primitive',
      source: {
        path: 'sprites/pigeon-primitive.png',
        mimeType: 'image/png',
      },
      size: {
        width: 96,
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
} as const satisfies VisualThemeManifest;

export const defaultVisualTheme = loadVisualTheme(defaultVisualThemeManifest);

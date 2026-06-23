import { FIRST_PLAYABLE_CONTENT_PACK_ID } from '../content/firstPlayableIds';
import {
  loadVisualTheme,
  type VisualThemeAssetPackLoaderMap,
  type VisualThemeManifest,
} from './visualTheme';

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

export const defaultVisualThemeAssetPackLoaders = {
  'ui-startup': () =>
    import('./parisPaperCutoutPacks/uiStartup').then((module) => module.default),
  'player-startup': () =>
    import('./parisPaperCutoutPacks/playerStartup').then(
      (module) => module.default,
    ),
  'player-motion-deferred': () =>
    import('./parisPaperCutoutPacks/playerMotionDeferred').then(
      (module) => module.default,
    ),
  'shared-vfx-startup': () =>
    import('./parisPaperCutoutPacks/sharedVfxStartup').then(
      (module) => module.default,
    ),
  'shared-zone-visuals': () =>
    import('./parisPaperCutoutPacks/sharedZoneVisuals').then(
      (module) => module.default,
    ),
  'city-zone-visuals': () =>
    import('./parisPaperCutoutPacks/cityZoneVisuals').then(
      (module) => module.default,
    ),
  'metro-zone-visuals': () =>
    import('./parisPaperCutoutPacks/metroZoneVisuals').then(
      (module) => module.default,
    ),
  'nature-zone-visuals': () =>
    import('./parisPaperCutoutPacks/natureZoneVisuals').then(
      (module) => module.default,
    ),
  'interiors-zone-visuals': () =>
    import('./parisPaperCutoutPacks/interiorsZoneVisuals').then(
      (module) => module.default,
    ),
} satisfies VisualThemeAssetPackLoaderMap;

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
      },
    },
  ],
  assetPacks: [
    {
      id: 'ui-startup',
      budgetGroup: 'ui',
      loadPhase: 'startup',
      atlasIds: [uiAtlasId],
      spriteIds: [
        'craftpix-cyberpunk-icon-01-32x32',
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
        'craftpix-undead-loot-icon-07-32x32',
        'craftpix-mineral-icon-01-32x32',
        'craftpix-mineral-icon-10-32x32',
      ],
      fallback: {
        kind: 'placeholder',
        reason: 'UI atlas missing during startup.',
      },
    },
    {
      id: 'player-startup',
      budgetGroup: 'shared',
      loadPhase: 'startup',
      spriteIds: ['player-polished-pigeon-idle-256x256'],
      fallback: {
        kind: 'placeholder',
        reason: 'Procedural player fallback remains available if player art is missing.',
      },
    },
    {
      id: 'player-motion-deferred',
      budgetGroup: 'shared',
      loadPhase: 'transition-prefetch',
      spriteIds: ['player-polished-pigeon-run-256x256-sheet'],
      fallback: {
        kind: 'skip',
        reason: 'Player idle sprite can remain active until motion art loads.',
      },
      optional: true,
    },
    {
      id: 'shared-vfx-startup',
      budgetGroup: 'shared',
      loadPhase: 'startup',
      spriteIds: [
        'craftpix-tiny-hero-walk-dust-sheet',
        'craftpix-tiny-hero-jump-dust-sheet',
      ],
      fallback: {
        kind: 'skip',
        reason: 'Optional movement VFX can be skipped when unavailable.',
      },
      optional: true,
    },
    {
      id: 'shared-zone-visuals',
      budgetGroup: 'shared',
      loadPhase: 'zone-entry',
      spriteIds: [
        'craftpix-street-rat-walk-32x32-sheet',
        'craftpix-street-cat-1-walk-48x48-sheet',
        'craftpix-street-dog-1-walk-48x48-sheet',
        'craftpix-green-zone-stone-6-70x44',
        'craftpix-green-zone-fountain-1-72x72',
        'craftpix-topdown-bush-blue-flowers-32x32',
        'craftpix-topdown-bush-simple-1-32x32',
        'craftpix-cloud-gray-shape-2-190x46',
        'craftpix-loot-envelope-32x32',
      ],
      zoneIds: [
        'catacombes_service_tunnels',
        'future_clean_city_order_route',
      ],
      zoneKinds: ['city', 'metro', 'restaurant', 'nature'],
      fallback: {
        kind: 'placeholder',
        reason: 'Shared small zone visuals should remain visible if missing.',
      },
    },
    {
      id: 'city-zone-visuals',
      budgetGroup: 'city',
      loadPhase: 'zone-entry',
      spriteIds: [
        'craftpix-hunt-black-grouse-flight-32x32-sheet',
        'craftpix-street-city4-pale-houses-midground-1920x1080',
        'craftpix-street-city4-pale-fountain-bush-midground-1920x1080',
        'craftpix-sky-clouds-02-layer-1-576x324',
        'craftpix-bridges-water-animation-sheet',
        'craftpix-green-zone-bench-1-45x22',
        'craftpix-ruins-brown-gray-2',
      ],
      zoneIds: ['future_clean_city_order_route'],
      zoneKinds: ['city'],
      fallback: {
        kind: 'placeholder',
        reason: 'City-specific visuals should remain visible if missing.',
      },
    },
    {
      id: 'metro-zone-visuals',
      budgetGroup: 'metro',
      loadPhase: 'zone-entry',
      spriteIds: [
        'craftpix-stalingrad-station-regular-1-idle-128x128-sheet',
        'craftpix-stalingrad-station-regular-2-idle-128x128-sheet',
        'craftpix-stalingrad-station-regular-3-idle-128x128-sheet',
      ],
      zoneIds: ['stalingrad_ticket_court'],
      zoneKinds: ['metro'],
      fallback: {
        kind: 'placeholder',
        reason: 'Metro ambience actor should remain visible if missing.',
      },
    },
    {
      id: 'nature-zone-visuals',
      budgetGroup: 'nature',
      loadPhase: 'zone-entry',
      spriteIds: [
        'bois-de-vincennes-forest-tileset-32x32',
        'bois-de-vincennes-forest-rocks-124x124-sheet',
        'bois-de-vincennes-forest-leaves-32x32-sheet',
        'bois-de-vincennes-forest-tree-1',
        'bois-de-vincennes-forest-tree-2',
        'bois-de-vincennes-forest-tree-3',
        'craftpix-topdown-tree-plain-2',
        'craftpix-topdown-tree-broken-4',
        'craftpix-green-zone-bush-17-50x25',
        'craftpix-topdown-bush-pink-flowers-32x32',
        'craftpix-topdown-fern-1-32x32',
        'craftpix-forest-chanterelles-1-32x32',
        'craftpix-cloud-white-shape-2-144x33',
        'craftpix-hunt-hare-walk-32x32-sheet',
      ],
      zoneIds: ['bois_vincennes_night_clearing'],
      zoneKinds: ['nature'],
      fallback: {
        kind: 'placeholder',
        reason: 'Nature visuals should remain visible if missing.',
      },
    },
    {
      id: 'interiors-zone-visuals',
      budgetGroup: 'interiors',
      loadPhase: 'zone-entry',
      spriteIds: [
        'craftpix-undead-bones-6',
        'craftpix-crystal-yellow-3',
        'craftpix-glassblower-light-animation-sheet',
        'craftpix-glassblower-forge-prop',
        'interior-isometric-floor-atlas-96x96',
        'craftpix-cave-crystal-blue-green-32x32',
        'craftpix-cave-crystal-white-32x32',
        'craftpix-cave-mushroom-1-light-32x32',
        'craftpix-cave-rock-beige-light-64x64',
      ],
      zoneIds: [
        'bistro_crumbs_interior',
        'catacombes_service_tunnels',
        'zone_marais_gallery_terrasse',
      ],
      fallback: {
        kind: 'placeholder',
        reason: 'Interior quest visuals should remain visible if missing.',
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
  uiAssetSets: [
    {
      id: 'hud',
      spriteIds: [
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-cyberpunk-icon-01-32x32',
        'craftpix-mineral-icon-01-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
        'craftpix-mineral-icon-10-32x32',
        'craftpix-undead-loot-icon-07-32x32',
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-mineral-icon-01-32x32',
      ],
    },
    {
      id: 'dialogue',
      spriteIds: [
        'craftpix-cyberpunk-icon-33-32x32',
        'craftpix-cyberpunk-icon-01-32x32',
        'craftpix-mineral-icon-01-32x32',
        'craftpix-undead-loot-icon-07-32x32',
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-mineral-icon-10-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
        'craftpix-cyberpunk-icon-01-32x32',
      ],
    },
    {
      id: 'quest-log',
      spriteIds: [
        'craftpix-cyberpunk-icon-01-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
        'craftpix-mineral-icon-01-32x32',
        'craftpix-undead-loot-icon-07-32x32',
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-mineral-icon-10-32x32',
        'craftpix-cyberpunk-icon-01-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
      ],
    },
    {
      id: 'inventory',
      spriteIds: [
        'craftpix-mineral-icon-10-32x32',
        'craftpix-undead-loot-icon-07-32x32',
        'craftpix-cyberpunk-icon-01-32x32',
        'craftpix-mineral-icon-01-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
        'craftpix-mineral-icon-10-32x32',
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-undead-loot-icon-07-32x32',
      ],
    },
    {
      id: 'map',
      spriteIds: [
        'craftpix-mineral-icon-01-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-cyberpunk-icon-01-32x32',
        'craftpix-mineral-icon-10-32x32',
        'craftpix-undead-loot-icon-07-32x32',
        'craftpix-mineral-icon-01-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
      ],
    },
    {
      id: 'pause',
      spriteIds: [
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-mineral-icon-10-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
        'craftpix-undead-loot-icon-07-32x32',
        'craftpix-cyberpunk-icon-01-32x32',
        'craftpix-mineral-icon-01-32x32',
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-mineral-icon-10-32x32',
      ],
    },
    {
      id: 'completion',
      spriteIds: [
        'craftpix-mineral-icon-10-32x32',
        'craftpix-cyberpunk-icon-08-32x32',
        'craftpix-undead-loot-icon-07-32x32',
        'craftpix-mineral-icon-01-32x32',
        'craftpix-cyberpunk-icon-33-32x32',
        'craftpix-cyberpunk-icon-01-32x32',
        'craftpix-mineral-icon-10-32x32',
        'craftpix-cyberpunk-icon-08-32x32',
      ],
    },
  ],
  sprites: [
    {
      id: 'player-polished-pigeon-idle-256x256',
      source: {
        path: 'characters/player-polished-pigeon-idle-256x256.png',
        mimeType: 'image/png',
      },
      size: {
        width: 256,
        height: 256,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'player-polished-pigeon-run-256x256-sheet',
      source: {
        path: 'characters/player-polished-pigeon-run-256x256-sheet.png',
        mimeType: 'image/png',
      },
      size: {
        width: 1280,
        height: 256,
      },
      frameSize: {
        width: 256,
        height: 256,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'bois-de-vincennes-forest-tileset-32x32',
      source: {
        path: 'tilesets/bois-de-vincennes-forest-tileset-32x32.png',
        mimeType: 'image/png',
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
      },
      size: {
        width: 80,
        height: 80,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-street-city4-pale-houses-midground-1920x1080',
      source: {
        path: 'backgrounds/craftpix-street-city4-pale-houses-midground-1920x1080.png',
        mimeType: 'image/png',
      },
      size: {
        width: 1920,
        height: 1080,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-street-city4-pale-fountain-bush-midground-1920x1080',
      source: {
        path: 'backgrounds/craftpix-street-city4-pale-fountain-bush-midground-1920x1080.png',
        mimeType: 'image/png',
      },
      size: {
        width: 1920,
        height: 1080,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-sky-clouds-02-layer-1-576x324',
      source: {
        path: 'backgrounds/craftpix-sky-clouds-02-layer-1-576x324.png',
        mimeType: 'image/png',
      },
      size: {
        width: 576,
        height: 324,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-cloud-gray-shape-2-190x46',
      source: {
        path: 'backgrounds/craftpix-cloud-gray-shape-2-190x46.png',
        mimeType: 'image/png',
      },
      size: {
        width: 190,
        height: 46,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-bridges-water-animation-sheet',
      source: {
        path: 'vfx/craftpix-bridges-water-animation-sheet.png',
        mimeType: 'image/png',
      },
      size: {
        width: 688,
        height: 192,
      },
      frameSize: {
        width: 172,
        height: 192,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-glassblower-light-animation-sheet',
      source: {
        path: 'vfx/craftpix-glassblower-light-animation-sheet.png',
        mimeType: 'image/png',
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
      id: 'craftpix-glassblower-forge-prop',
      source: {
        path: 'props/craftpix-glassblower-forge-prop.png',
        mimeType: 'image/png',
      },
      size: {
        width: 384,
        height: 96,
      },
      frameSize: {
        width: 64,
        height: 96,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'interior-isometric-floor-atlas-96x96',
      source: {
        path: 'tilesets/interior-isometric-floor-atlas-96x96.png',
        mimeType: 'image/png',
      },
      size: {
        width: 96,
        height: 96,
      },
      frameSize: {
        width: 32,
        height: 32,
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
      id: 'craftpix-stalingrad-station-regular-2-idle-128x128-sheet',
      source: {
        path: 'characters/craftpix-stalingrad-station-regular-2-idle-128x128-sheet.png',
        mimeType: 'image/png',
      },
      size: {
        width: 896,
        height: 128,
      },
      frameSize: {
        width: 128,
        height: 128,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-stalingrad-station-regular-3-idle-128x128-sheet',
      source: {
        path: 'characters/craftpix-stalingrad-station-regular-3-idle-128x128-sheet.png',
        mimeType: 'image/png',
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
      },
      size: {
        width: 50,
        height: 25,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-green-zone-fountain-1-72x72',
      source: {
        path: 'props/craftpix-green-zone-fountain-1-72x72.png',
        mimeType: 'image/png',
      },
      size: {
        width: 72,
        height: 72,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-topdown-bush-pink-flowers-32x32',
      source: {
        path: 'props/craftpix-topdown-bush-pink-flowers-32x32.png',
        mimeType: 'image/png',
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-topdown-bush-blue-flowers-32x32',
      source: {
        path: 'props/craftpix-topdown-bush-blue-flowers-32x32.png',
        mimeType: 'image/png',
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-topdown-bush-simple-1-32x32',
      source: {
        path: 'props/craftpix-topdown-bush-simple-1-32x32.png',
        mimeType: 'image/png',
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
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-cave-crystal-white-32x32',
      source: {
        path: 'props/craftpix-cave-crystal-white-32x32.png',
        mimeType: 'image/png',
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
      },
      size: {
        width: 32,
        height: 32,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-cave-rock-beige-light-64x64',
      source: {
        path: 'props/craftpix-cave-rock-beige-light-64x64.png',
        mimeType: 'image/png',
      },
      size: {
        width: 64,
        height: 64,
      },
      approval: projectApprovedOnly,
    },
    {
      id: 'craftpix-green-zone-bench-1-45x22',
      source: {
        path: 'props/craftpix-green-zone-bench-1-45x22.png',
        mimeType: 'image/png',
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
      id: 'rue-start-houses-midground',
      assetId: 'craftpix-street-city4-pale-houses-midground-1920x1080',
      target: {
        kind: 'zone',
        id: 'rue_des_miettes',
      },
      position: {
        x: 392,
        y: 598,
      },
      origin: {
        x: 0.5,
        y: 0.7,
      },
      scale: 0.22,
      alpha: 0.58,
      depthOffset: -190,
    },
    {
      id: 'rue-start-sky-layer',
      assetId: 'craftpix-sky-clouds-02-layer-1-576x324',
      target: {
        kind: 'zone',
        id: 'rue_des_miettes',
      },
      position: {
        x: 420,
        y: 432,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.34,
      alpha: 0.34,
      depthOffset: -230,
    },
    {
      id: 'rue-start-fountain-splash',
      assetId: 'craftpix-green-zone-fountain-1-72x72',
      target: {
        kind: 'zone',
        id: 'rue_des_miettes',
      },
      position: {
        x: 516,
        y: 656,
      },
      origin: {
        x: 0.5,
        y: 0.78,
      },
      scale: 1.18,
      alpha: 0.88,
      depthOffset: -8,
    },
    {
      id: 'rue-start-bench',
      assetId: 'craftpix-green-zone-bench-1-45x22',
      target: {
        kind: 'zone',
        id: 'rue_des_miettes',
      },
      position: {
        x: 286,
        y: 742,
      },
      origin: {
        x: 0.5,
        y: 0.68,
      },
      scale: 2.08,
      alpha: 0.9,
      depthOffset: -8,
    },
    {
      id: 'rue-start-blue-bush',
      assetId: 'craftpix-topdown-bush-blue-flowers-32x32',
      target: {
        kind: 'zone',
        id: 'rue_des_miettes',
      },
      position: {
        x: 224,
        y: 792,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.32,
      alpha: 0.84,
      depthOffset: -5,
    },
    {
      id: 'rue-start-gray-cloud',
      assetId: 'craftpix-cloud-gray-shape-2-190x46',
      target: {
        kind: 'zone',
        id: 'rue_des_miettes',
      },
      position: {
        x: 610,
        y: 460,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.82,
      alpha: 0.46,
      depthOffset: -210,
    },
    {
      id: 'rue-start-sidewalk-bench',
      assetId: 'craftpix-green-zone-bench-1-45x22',
      target: {
        kind: 'zone',
        id: 'rue_des_miettes',
      },
      position: {
        x: 626,
        y: 716,
      },
      origin: {
        x: 0.5,
        y: 0.68,
      },
      scale: 1.7,
      alpha: 0.78,
      depthOffset: -10,
    },
    {
      id: 'rue-start-curb-bush',
      assetId: 'craftpix-topdown-bush-simple-1-32x32',
      target: {
        kind: 'zone',
        id: 'rue_des_miettes',
      },
      position: {
        x: 694,
        y: 774,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.16,
      alpha: 0.76,
      depthOffset: -5,
    },
    {
      id: 'cite-platform-regular-one',
      assetId: 'craftpix-stalingrad-station-regular-1-idle-128x128-sheet',
      target: {
        kind: 'zone',
        id: 'cite_station_platform',
      },
      position: {
        x: 268,
        y: 568,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.34,
      alpha: 0.82,
      depthOffset: -3,
      frame: 0,
    },
    {
      id: 'cite-platform-regular-two',
      assetId: 'craftpix-stalingrad-station-regular-2-idle-128x128-sheet',
      target: {
        kind: 'zone',
        id: 'cite_station_platform',
      },
      position: {
        x: 364,
        y: 552,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.32,
      alpha: 0.78,
      depthOffset: -4,
      frame: 1,
    },
    {
      id: 'cite-platform-regular-three',
      assetId: 'craftpix-stalingrad-station-regular-3-idle-128x128-sheet',
      target: {
        kind: 'zone',
        id: 'cite_station_platform',
      },
      position: {
        x: 456,
        y: 578,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.31,
      alpha: 0.8,
      depthOffset: -3,
      frame: 2,
    },
    {
      id: 'cite-platform-ticket-icon',
      assetId: 'craftpix-cyberpunk-icon-01-32x32',
      target: {
        kind: 'zone',
        id: 'cite_station_platform',
      },
      position: {
        x: 222,
        y: 430,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.18,
      alpha: 0.9,
      depthOffset: -2,
    },
    {
      id: 'cite-platform-route-icon',
      assetId: 'craftpix-cyberpunk-icon-33-32x32',
      target: {
        kind: 'zone',
        id: 'cite_station_platform',
      },
      position: {
        x: 430,
        y: 420,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.12,
      alpha: 0.9,
      depthOffset: -2,
    },
    {
      id: 'cite-platform-stone-marker',
      assetId: 'craftpix-green-zone-stone-6-70x44',
      target: {
        kind: 'zone',
        id: 'cite_station_platform',
      },
      position: {
        x: 520,
        y: 626,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.72,
      alpha: 0.72,
      depthOffset: -5,
    },
    {
      id: 'cite-platform-envelope-ticket',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'cite_station_platform',
      },
      position: {
        x: 330,
        y: 448,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.94,
      alpha: 0.86,
      depthOffset: -2,
    },
    {
      id: 'cite-platform-blue-bush-ad',
      assetId: 'craftpix-topdown-bush-blue-flowers-32x32',
      target: {
        kind: 'zone',
        id: 'cite_station_platform',
      },
      position: {
        x: 168,
        y: 618,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.92,
      alpha: 0.68,
      depthOffset: -6,
    },
    {
      id: 'bistro-floor-tile-a',
      assetId: 'interior-isometric-floor-atlas-96x96',
      target: {
        kind: 'zone',
        id: 'bistro_crumbs_interior',
      },
      position: {
        x: 130,
        y: 666,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.34,
      alpha: 0.78,
      depthOffset: -6,
      frame: 0,
    },
    {
      id: 'bistro-floor-tile-b',
      assetId: 'interior-isometric-floor-atlas-96x96',
      target: {
        kind: 'zone',
        id: 'bistro_crumbs_interior',
      },
      position: {
        x: 232,
        y: 622,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.26,
      alpha: 0.72,
      depthOffset: -6,
      frame: 1,
    },
    {
      id: 'bistro-forge-glow',
      assetId: 'craftpix-glassblower-forge-prop',
      target: {
        kind: 'zone',
        id: 'bistro_crumbs_interior',
      },
      position: {
        x: 330,
        y: 610,
      },
      origin: {
        x: 0.5,
        y: 0.9,
      },
      scale: 0.58,
      alpha: 0.86,
      depthOffset: -5,
      frame: 0,
    },
    {
      id: 'bistro-warm-light',
      assetId: 'craftpix-glassblower-light-animation-sheet',
      target: {
        kind: 'zone',
        id: 'bistro_crumbs_interior',
      },
      position: {
        x: 260,
        y: 524,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.38,
      alpha: 0.76,
      depthOffset: -10,
      frame: 0,
    },
    {
      id: 'bistro-envelope-menu',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'bistro_crumbs_interior',
      },
      position: {
        x: 178,
        y: 676,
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
      id: 'bistro-crystal-counter',
      assetId: 'craftpix-cave-crystal-white-32x32',
      target: {
        kind: 'zone',
        id: 'bistro_crumbs_interior',
      },
      position: {
        x: 420,
        y: 640,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.88,
      alpha: 0.72,
      depthOffset: -4,
    },
    {
      id: 'bistro-floor-stone-marker',
      assetId: 'craftpix-green-zone-stone-6-70x44',
      target: {
        kind: 'zone',
        id: 'bistro_crumbs_interior',
      },
      position: {
        x: 78,
        y: 720,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.68,
      alpha: 0.68,
      depthOffset: -6,
    },
    {
      id: 'bistro-order-icon',
      assetId: 'craftpix-cyberpunk-icon-08-32x32',
      target: {
        kind: 'zone',
        id: 'bistro_crumbs_interior',
      },
      position: {
        x: 384,
        y: 544,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.9,
      alpha: 0.82,
      depthOffset: -2,
    },
    {
      id: 'square-gate-tree',
      assetId: 'bois-de-vincennes-forest-tree-1',
      target: {
        kind: 'zone',
        id: 'square_plume_park',
      },
      position: {
        x: 300,
        y: 762,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 1.18,
      alpha: 0.88,
      depthOffset: -28,
    },
    {
      id: 'square-gate-fountain',
      assetId: 'craftpix-green-zone-fountain-1-72x72',
      target: {
        kind: 'zone',
        id: 'square_plume_park',
      },
      position: {
        x: 270,
        y: 690,
      },
      origin: {
        x: 0.5,
        y: 0.78,
      },
      scale: 1.16,
      alpha: 0.88,
      depthOffset: -8,
    },
    {
      id: 'square-gate-blue-bush',
      assetId: 'craftpix-topdown-bush-blue-flowers-32x32',
      target: {
        kind: 'zone',
        id: 'square_plume_park',
      },
      position: {
        x: 132,
        y: 790,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.28,
      alpha: 0.84,
      depthOffset: -5,
    },
    {
      id: 'square-gate-low-bush',
      assetId: 'craftpix-topdown-bush-simple-1-32x32',
      target: {
        kind: 'zone',
        id: 'square_plume_park',
      },
      position: {
        x: 352,
        y: 742,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.22,
      alpha: 0.82,
      depthOffset: -5,
    },
    {
      id: 'square-gate-stone',
      assetId: 'craftpix-green-zone-stone-6-70x44',
      target: {
        kind: 'zone',
        id: 'square_plume_park',
      },
      position: {
        x: 222,
        y: 820,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.82,
      alpha: 0.82,
      depthOffset: -5,
    },
    {
      id: 'square-gate-tree-two',
      assetId: 'bois-de-vincennes-forest-tree-2',
      target: {
        kind: 'zone',
        id: 'square_plume_park',
      },
      position: {
        x: 92,
        y: 734,
      },
      origin: {
        x: 0.5,
        y: 1,
      },
      scale: 0.9,
      alpha: 0.74,
      depthOffset: -30,
    },
    {
      id: 'square-gate-envelope',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'square_plume_park',
      },
      position: {
        x: 430,
        y: 706,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.9,
      alpha: 0.82,
      depthOffset: -2,
    },
    {
      id: 'square-gate-cloud',
      assetId: 'craftpix-cloud-gray-shape-2-190x46',
      target: {
        kind: 'zone',
        id: 'square_plume_park',
      },
      position: {
        x: 448,
        y: 526,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.62,
      alpha: 0.32,
      depthOffset: -180,
    },
    {
      id: 'catacombes-near-grate-white-crystal',
      assetId: 'craftpix-cave-crystal-white-32x32',
      target: {
        kind: 'zone',
        id: 'catacombes_service_tunnels',
      },
      position: {
        x: 250,
        y: 664,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.06,
      alpha: 0.78,
      depthOffset: -4,
    },
    {
      id: 'catacombes-near-grate-beige-rock',
      assetId: 'craftpix-cave-rock-beige-light-64x64',
      target: {
        kind: 'zone',
        id: 'catacombes_service_tunnels',
      },
      position: {
        x: 158,
        y: 648,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.72,
      alpha: 0.72,
      depthOffset: -6,
    },
    {
      id: 'catacombes-near-grate-blue-crystal',
      assetId: 'craftpix-cave-crystal-blue-green-32x32',
      target: {
        kind: 'zone',
        id: 'catacombes_service_tunnels',
      },
      position: {
        x: 316,
        y: 704,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.98,
      alpha: 0.76,
      depthOffset: -4,
    },
    {
      id: 'catacombes-near-grate-white-chip',
      assetId: 'craftpix-cave-crystal-white-32x32',
      target: {
        kind: 'zone',
        id: 'catacombes_service_tunnels',
      },
      position: {
        x: 386,
        y: 648,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.82,
      alpha: 0.76,
      depthOffset: -5,
    },
    {
      id: 'catacombes-near-grate-mushroom',
      assetId: 'craftpix-cave-mushroom-1-light-32x32',
      target: {
        kind: 'zone',
        id: 'catacombes_service_tunnels',
      },
      position: {
        x: 114,
        y: 702,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.02,
      alpha: 0.72,
      depthOffset: -4,
    },
    {
      id: 'catacombes-near-grate-stone-marker',
      assetId: 'craftpix-green-zone-stone-6-70x44',
      target: {
        kind: 'zone',
        id: 'catacombes_service_tunnels',
      },
      position: {
        x: 464,
        y: 704,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.7,
      alpha: 0.7,
      depthOffset: -6,
    },
    {
      id: 'marais-arrival-backdrop',
      assetId: 'craftpix-street-city4-pale-fountain-bush-midground-1920x1080',
      target: {
        kind: 'zone',
        id: 'zone_marais_gallery_terrasse',
      },
      position: {
        x: 240,
        y: 538,
      },
      origin: {
        x: 0.5,
        y: 0.7,
      },
      scale: 0.18,
      alpha: 0.52,
      depthOffset: -160,
    },
    {
      id: 'marais-arrival-bench',
      assetId: 'craftpix-green-zone-bench-1-45x22',
      target: {
        kind: 'zone',
        id: 'zone_marais_gallery_terrasse',
      },
      position: {
        x: 148,
        y: 646,
      },
      origin: {
        x: 0.5,
        y: 0.68,
      },
      scale: 1.9,
      alpha: 0.86,
      depthOffset: -8,
    },
    {
      id: 'marais-arrival-envelope',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'zone_marais_gallery_terrasse',
      },
      position: {
        x: 224,
        y: 620,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.96,
      alpha: 0.9,
      depthOffset: -2,
    },
    {
      id: 'marais-arrival-light',
      assetId: 'craftpix-glassblower-light-animation-sheet',
      target: {
        kind: 'zone',
        id: 'zone_marais_gallery_terrasse',
      },
      position: {
        x: 308,
        y: 556,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.36,
      alpha: 0.74,
      depthOffset: -8,
      frame: 0,
    },
    {
      id: 'marais-arrival-blue-bush',
      assetId: 'craftpix-topdown-bush-blue-flowers-32x32',
      target: {
        kind: 'zone',
        id: 'zone_marais_gallery_terrasse',
      },
      position: {
        x: 330,
        y: 660,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.14,
      alpha: 0.8,
      depthOffset: -5,
    },
    {
      id: 'marais-arrival-cloud',
      assetId: 'craftpix-cloud-gray-shape-2-190x46',
      target: {
        kind: 'zone',
        id: 'zone_marais_gallery_terrasse',
      },
      position: {
        x: 420,
        y: 438,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.58,
      alpha: 0.34,
      depthOffset: -180,
    },
    {
      id: 'marais-arrival-route-icon',
      assetId: 'craftpix-cyberpunk-icon-33-32x32',
      target: {
        kind: 'zone',
        id: 'zone_marais_gallery_terrasse',
      },
      position: {
        x: 382,
        y: 610,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.9,
      alpha: 0.84,
      depthOffset: -2,
    },
    {
      id: 'marais-arrival-low-bush',
      assetId: 'craftpix-topdown-bush-simple-1-32x32',
      target: {
        kind: 'zone',
        id: 'zone_marais_gallery_terrasse',
      },
      position: {
        x: 82,
        y: 674,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.02,
      alpha: 0.74,
      depthOffset: -5,
    },
    {
      id: 'quais-arrival-water-bridge',
      assetId: 'craftpix-bridges-water-animation-sheet',
      target: {
        kind: 'zone',
        id: 'zone_quais_fanfare_bouquinistes',
      },
      position: {
        x: 310,
        y: 608,
      },
      origin: {
        x: 0.5,
        y: 0.68,
      },
      scale: 0.32,
      alpha: 0.82,
      depthOffset: -14,
      frame: 0,
    },
    {
      id: 'quais-arrival-bench',
      assetId: 'craftpix-green-zone-bench-1-45x22',
      target: {
        kind: 'zone',
        id: 'zone_quais_fanfare_bouquinistes',
      },
      position: {
        x: 176,
        y: 616,
      },
      origin: {
        x: 0.5,
        y: 0.68,
      },
      scale: 1.92,
      alpha: 0.86,
      depthOffset: -8,
    },
    {
      id: 'quais-arrival-cloud',
      assetId: 'craftpix-cloud-gray-shape-2-190x46',
      target: {
        kind: 'zone',
        id: 'zone_quais_fanfare_bouquinistes',
      },
      position: {
        x: 316,
        y: 352,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.86,
      alpha: 0.46,
      depthOffset: -190,
    },
    {
      id: 'quais-arrival-fountain',
      assetId: 'craftpix-green-zone-fountain-1-72x72',
      target: {
        kind: 'zone',
        id: 'zone_quais_fanfare_bouquinistes',
      },
      position: {
        x: 366,
        y: 552,
      },
      origin: {
        x: 0.5,
        y: 0.78,
      },
      scale: 0.98,
      alpha: 0.78,
      depthOffset: -8,
    },
    {
      id: 'quais-arrival-envelope',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'zone_quais_fanfare_bouquinistes',
      },
      position: {
        x: 248,
        y: 566,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.98,
      alpha: 0.88,
      depthOffset: -2,
    },
    {
      id: 'quais-arrival-route-icon',
      assetId: 'craftpix-cyberpunk-icon-33-32x32',
      target: {
        kind: 'zone',
        id: 'zone_quais_fanfare_bouquinistes',
      },
      position: {
        x: 430,
        y: 598,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.9,
      alpha: 0.84,
      depthOffset: -2,
    },
    {
      id: 'quais-arrival-blue-bush',
      assetId: 'craftpix-topdown-bush-blue-flowers-32x32',
      target: {
        kind: 'zone',
        id: 'zone_quais_fanfare_bouquinistes',
      },
      position: {
        x: 112,
        y: 654,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.02,
      alpha: 0.74,
      depthOffset: -5,
    },
    {
      id: 'stalingrad-entry-regular-one',
      assetId: 'craftpix-stalingrad-station-regular-1-idle-128x128-sheet',
      target: {
        kind: 'zone',
        id: 'stalingrad_ticket_court',
      },
      position: {
        x: 250,
        y: 628,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.34,
      alpha: 0.82,
      depthOffset: -3,
      frame: 0,
    },
    {
      id: 'stalingrad-entry-regular-two',
      assetId: 'craftpix-stalingrad-station-regular-2-idle-128x128-sheet',
      target: {
        kind: 'zone',
        id: 'stalingrad_ticket_court',
      },
      position: {
        x: 342,
        y: 610,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.32,
      alpha: 0.78,
      depthOffset: -4,
      frame: 1,
    },
    {
      id: 'stalingrad-entry-regular-three',
      assetId: 'craftpix-stalingrad-station-regular-3-idle-128x128-sheet',
      target: {
        kind: 'zone',
        id: 'stalingrad_ticket_court',
      },
      position: {
        x: 426,
        y: 638,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.3,
      alpha: 0.8,
      depthOffset: -3,
      frame: 2,
    },
    {
      id: 'stalingrad-entry-ticket-icon',
      assetId: 'craftpix-cyberpunk-icon-01-32x32',
      target: {
        kind: 'zone',
        id: 'stalingrad_ticket_court',
      },
      position: {
        x: 204,
        y: 486,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.16,
      alpha: 0.9,
      depthOffset: -2,
    },
    {
      id: 'stalingrad-entry-route-icon',
      assetId: 'craftpix-cyberpunk-icon-33-32x32',
      target: {
        kind: 'zone',
        id: 'stalingrad_ticket_court',
      },
      position: {
        x: 402,
        y: 472,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.12,
      alpha: 0.9,
      depthOffset: -2,
    },
    {
      id: 'stalingrad-entry-stone',
      assetId: 'craftpix-green-zone-stone-6-70x44',
      target: {
        kind: 'zone',
        id: 'stalingrad_ticket_court',
      },
      position: {
        x: 504,
        y: 684,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.72,
      alpha: 0.7,
      depthOffset: -5,
    },
    {
      id: 'stalingrad-entry-envelope',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'stalingrad_ticket_court',
      },
      position: {
        x: 306,
        y: 492,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.9,
      alpha: 0.84,
      depthOffset: -2,
    },
    {
      id: 'stalingrad-entry-mineral-icon',
      assetId: 'craftpix-mineral-icon-01-32x32',
      target: {
        kind: 'zone',
        id: 'stalingrad_ticket_court',
      },
      position: {
        x: 482,
        y: 500,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.9,
      alpha: 0.84,
      depthOffset: -2,
    },
    {
      id: 'ratp-entry-regular-two',
      assetId: 'craftpix-stalingrad-station-regular-2-idle-128x128-sheet',
      target: {
        kind: 'zone',
        id: 'ratp_controller_corridor',
      },
      position: {
        x: 276,
        y: 560,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.32,
      alpha: 0.78,
      depthOffset: -4,
      frame: 2,
    },
    {
      id: 'ratp-entry-regular-three',
      assetId: 'craftpix-stalingrad-station-regular-3-idle-128x128-sheet',
      target: {
        kind: 'zone',
        id: 'ratp_controller_corridor',
      },
      position: {
        x: 360,
        y: 586,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.3,
      alpha: 0.8,
      depthOffset: -3,
      frame: 3,
    },
    {
      id: 'ratp-entry-ticket-icon',
      assetId: 'craftpix-cyberpunk-icon-01-32x32',
      target: {
        kind: 'zone',
        id: 'ratp_controller_corridor',
      },
      position: {
        x: 190,
        y: 448,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.16,
      alpha: 0.88,
      depthOffset: -2,
    },
    {
      id: 'ratp-entry-route-icon',
      assetId: 'craftpix-cyberpunk-icon-33-32x32',
      target: {
        kind: 'zone',
        id: 'ratp_controller_corridor',
      },
      position: {
        x: 420,
        y: 452,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.1,
      alpha: 0.88,
      depthOffset: -2,
    },
    {
      id: 'ratp-entry-stone',
      assetId: 'craftpix-green-zone-stone-6-70x44',
      target: {
        kind: 'zone',
        id: 'ratp_controller_corridor',
      },
      position: {
        x: 232,
        y: 628,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.74,
      alpha: 0.7,
      depthOffset: -5,
    },
    {
      id: 'ratp-entry-regular-one',
      assetId: 'craftpix-stalingrad-station-regular-1-idle-128x128-sheet',
      target: {
        kind: 'zone',
        id: 'ratp_controller_corridor',
      },
      position: {
        x: 448,
        y: 590,
      },
      origin: {
        x: 0.5,
        y: 0.92,
      },
      scale: 0.3,
      alpha: 0.76,
      depthOffset: -3,
      frame: 1,
    },
    {
      id: 'ratp-entry-envelope',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'ratp_controller_corridor',
      },
      position: {
        x: 306,
        y: 464,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.9,
      alpha: 0.82,
      depthOffset: -2,
    },
    {
      id: 'ratp-entry-mineral-icon',
      assetId: 'craftpix-mineral-icon-10-32x32',
      target: {
        kind: 'zone',
        id: 'ratp_controller_corridor',
      },
      position: {
        x: 474,
        y: 524,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.88,
      alpha: 0.82,
      depthOffset: -2,
    },
    {
      id: 'republique-entry-backdrop',
      assetId: 'craftpix-street-city4-pale-houses-midground-1920x1080',
      target: {
        kind: 'zone',
        id: 'place_republique_strike',
      },
      position: {
        x: 248,
        y: 638,
      },
      origin: {
        x: 0.5,
        y: 0.7,
      },
      scale: 0.2,
      alpha: 0.52,
      depthOffset: -180,
    },
    {
      id: 'republique-entry-rubble',
      assetId: 'craftpix-ruins-brown-gray-2',
      target: {
        kind: 'zone',
        id: 'place_republique_strike',
      },
      position: {
        x: 310,
        y: 724,
      },
      origin: {
        x: 0.5,
        y: 0.74,
      },
      scale: 0.68,
      alpha: 0.82,
      depthOffset: -8,
    },
    {
      id: 'republique-entry-bench',
      assetId: 'craftpix-green-zone-bench-1-45x22',
      target: {
        kind: 'zone',
        id: 'place_republique_strike',
      },
      position: {
        x: 154,
        y: 796,
      },
      origin: {
        x: 0.5,
        y: 0.68,
      },
      scale: 1.9,
      alpha: 0.84,
      depthOffset: -8,
    },
    {
      id: 'republique-entry-cloud',
      assetId: 'craftpix-cloud-gray-shape-2-190x46',
      target: {
        kind: 'zone',
        id: 'place_republique_strike',
      },
      position: {
        x: 350,
        y: 500,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.82,
      alpha: 0.42,
      depthOffset: -190,
    },
    {
      id: 'republique-entry-envelope',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'place_republique_strike',
      },
      position: {
        x: 226,
        y: 720,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.98,
      alpha: 0.88,
      depthOffset: -2,
    },
    {
      id: 'republique-entry-blue-bush',
      assetId: 'craftpix-topdown-bush-blue-flowers-32x32',
      target: {
        kind: 'zone',
        id: 'place_republique_strike',
      },
      position: {
        x: 416,
        y: 780,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 1.02,
      alpha: 0.74,
      depthOffset: -5,
    },
    {
      id: 'future-route-backdrop',
      assetId: 'craftpix-street-city4-pale-fountain-bush-midground-1920x1080',
      target: {
        kind: 'zone',
        id: 'future_clean_city_order_route',
      },
      position: {
        x: 256,
        y: 310,
      },
      origin: {
        x: 0.5,
        y: 0.66,
      },
      scale: 0.16,
      alpha: 0.5,
      depthOffset: -150,
    },
    {
      id: 'future-route-bench',
      assetId: 'craftpix-green-zone-bench-1-45x22',
      target: {
        kind: 'zone',
        id: 'future_clean_city_order_route',
      },
      position: {
        x: 126,
        y: 330,
      },
      origin: {
        x: 0.5,
        y: 0.68,
      },
      scale: 1.72,
      alpha: 0.84,
      depthOffset: -8,
    },
    {
      id: 'future-route-ticket-icon',
      assetId: 'craftpix-cyberpunk-icon-01-32x32',
      target: {
        kind: 'zone',
        id: 'future_clean_city_order_route',
      },
      position: {
        x: 216,
        y: 240,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 1.08,
      alpha: 0.86,
      depthOffset: -2,
    },
    {
      id: 'future-route-cloud',
      assetId: 'craftpix-cloud-gray-shape-2-190x46',
      target: {
        kind: 'zone',
        id: 'future_clean_city_order_route',
      },
      position: {
        x: 348,
        y: 172,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.54,
      alpha: 0.34,
      depthOffset: -170,
    },
    {
      id: 'future-route-blue-bush',
      assetId: 'craftpix-topdown-bush-blue-flowers-32x32',
      target: {
        kind: 'zone',
        id: 'future_clean_city_order_route',
      },
      position: {
        x: 88,
        y: 368,
      },
      origin: {
        x: 0.5,
        y: 0.72,
      },
      scale: 0.92,
      alpha: 0.72,
      depthOffset: -5,
    },
    {
      id: 'future-route-route-icon',
      assetId: 'craftpix-cyberpunk-icon-33-32x32',
      target: {
        kind: 'zone',
        id: 'future_clean_city_order_route',
      },
      position: {
        x: 344,
        y: 272,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.88,
      alpha: 0.82,
      depthOffset: -2,
    },
    {
      id: 'future-route-rubble',
      assetId: 'craftpix-ruins-brown-gray-2',
      target: {
        kind: 'zone',
        id: 'future_clean_city_order_route',
      },
      position: {
        x: 292,
        y: 350,
      },
      origin: {
        x: 0.5,
        y: 0.74,
      },
      scale: 0.58,
      alpha: 0.78,
      depthOffset: -8,
    },
    {
      id: 'future-route-envelope',
      assetId: 'craftpix-loot-envelope-32x32',
      target: {
        kind: 'zone',
        id: 'future_clean_city_order_route',
      },
      position: {
        x: 180,
        y: 300,
      },
      origin: {
        x: 0.5,
        y: 0.5,
      },
      scale: 0.92,
      alpha: 0.86,
      depthOffset: -2,
    },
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

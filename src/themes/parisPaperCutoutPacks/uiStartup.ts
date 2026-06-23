import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import uiAtlasMetadataUrl from '../../../assets/atlases/paris_paper_cutout/ui-atlas.json?url';
import uiAtlasImageUrl from '../../../assets/atlases/paris_paper_cutout/ui-atlas.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'ui-startup',
  atlases: {
    'ui-atlas': {
      imageRuntimeUrl: uiAtlasImageUrl,
      metadataRuntimeUrl: uiAtlasMetadataUrl,
    },
  },
};

export default pack;

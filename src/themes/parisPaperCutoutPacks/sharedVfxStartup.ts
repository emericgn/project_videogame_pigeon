import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import tinyHeroJumpDustSheetUrl from '../../../assets/processed/vfx/craftpix-tiny-hero-jump-dust-sheet.png';
import tinyHeroWalkDustSheetUrl from '../../../assets/processed/vfx/craftpix-tiny-hero-walk-dust-sheet.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'shared-vfx-startup',
  sprites: {
    'craftpix-tiny-hero-walk-dust-sheet': tinyHeroWalkDustSheetUrl,
    'craftpix-tiny-hero-jump-dust-sheet': tinyHeroJumpDustSheetUrl,
  },
};

export default pack;

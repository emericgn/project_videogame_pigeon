import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import craftpixCaveCrystalBlueGreenUrl from '../../../assets/processed/props/craftpix-cave-crystal-blue-green-32x32.png';
import craftpixCaveMushroom1LightUrl from '../../../assets/processed/props/craftpix-cave-mushroom-1-light-32x32.png';
import craftpixCrystalYellow3Url from '../../../assets/processed/props/craftpix-crystal-yellow-3.png';
import craftpixGlassblowerLightAnimationSheetUrl from '../../../assets/processed/vfx/craftpix-glassblower-light-animation-sheet.png';
import craftpixUndeadBones6Url from '../../../assets/processed/props/craftpix-undead-bones-6.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'interiors-zone-visuals',
  sprites: {
    'craftpix-undead-bones-6': craftpixUndeadBones6Url,
    'craftpix-crystal-yellow-3': craftpixCrystalYellow3Url,
    'craftpix-glassblower-light-animation-sheet':
      craftpixGlassblowerLightAnimationSheetUrl,
    'craftpix-cave-crystal-blue-green-32x32': craftpixCaveCrystalBlueGreenUrl,
    'craftpix-cave-mushroom-1-light-32x32': craftpixCaveMushroom1LightUrl,
  },
};

export default pack;

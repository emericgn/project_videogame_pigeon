import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import craftpixGreenZoneBench1Url from '../../../assets/processed/props/craftpix-green-zone-bench-1-45x22.png';
import craftpixHuntBlackGrouseFlightSheetUrl from '../../../assets/processed/characters/craftpix-hunt-black-grouse-flight-32x32-sheet.png';
import craftpixRuinsBrownGray2Url from '../../../assets/processed/props/craftpix-ruins-brown-gray-2.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'city-zone-visuals',
  sprites: {
    'craftpix-hunt-black-grouse-flight-32x32-sheet':
      craftpixHuntBlackGrouseFlightSheetUrl,
    'craftpix-green-zone-bench-1-45x22': craftpixGreenZoneBench1Url,
    'craftpix-ruins-brown-gray-2': craftpixRuinsBrownGray2Url,
  },
};

export default pack;

import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import craftpixGreenZoneBench1Url from '../../../assets/processed/props/craftpix-green-zone-bench-1-45x22.png';
import craftpixBridgesWaterAnimationSheetUrl from '../../../assets/processed/vfx/craftpix-bridges-water-animation-sheet.png';
import craftpixHuntBlackGrouseFlightSheetUrl from '../../../assets/processed/characters/craftpix-hunt-black-grouse-flight-32x32-sheet.png';
import craftpixRuinsBrownGray2Url from '../../../assets/processed/props/craftpix-ruins-brown-gray-2.png';
import craftpixSkyClouds02Layer1Url from '../../../assets/processed/backgrounds/craftpix-sky-clouds-02-layer-1-576x324.png';
import craftpixStreetCity4PaleFountainBushMidgroundUrl from '../../../assets/processed/backgrounds/craftpix-street-city4-pale-fountain-bush-midground-1920x1080.png';
import craftpixStreetCity4PaleHousesMidgroundUrl from '../../../assets/processed/backgrounds/craftpix-street-city4-pale-houses-midground-1920x1080.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'city-zone-visuals',
  sprites: {
    'craftpix-hunt-black-grouse-flight-32x32-sheet':
      craftpixHuntBlackGrouseFlightSheetUrl,
    'craftpix-street-city4-pale-houses-midground-1920x1080':
      craftpixStreetCity4PaleHousesMidgroundUrl,
    'craftpix-street-city4-pale-fountain-bush-midground-1920x1080':
      craftpixStreetCity4PaleFountainBushMidgroundUrl,
    'craftpix-sky-clouds-02-layer-1-576x324': craftpixSkyClouds02Layer1Url,
    'craftpix-bridges-water-animation-sheet':
      craftpixBridgesWaterAnimationSheetUrl,
    'craftpix-green-zone-bench-1-45x22': craftpixGreenZoneBench1Url,
    'craftpix-ruins-brown-gray-2': craftpixRuinsBrownGray2Url,
  },
};

export default pack;

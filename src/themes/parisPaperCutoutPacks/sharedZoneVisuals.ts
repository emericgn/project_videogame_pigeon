import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import craftpixCloudGrayShape2Url from '../../../assets/processed/backgrounds/craftpix-cloud-gray-shape-2-190x46.png';
import craftpixGreenZoneFountain1Url from '../../../assets/processed/props/craftpix-green-zone-fountain-1-72x72.png';
import craftpixGreenZoneStone6Url from '../../../assets/processed/props/craftpix-green-zone-stone-6-70x44.png';
import craftpixLootEnvelopeUrl from '../../../assets/processed/ui/craftpix-loot-envelope-32x32.png';
import craftpixStreetCat1WalkSheetUrl from '../../../assets/processed/characters/craftpix-street-cat-1-walk-48x48-sheet.png';
import craftpixStreetDog1WalkSheetUrl from '../../../assets/processed/characters/craftpix-street-dog-1-walk-48x48-sheet.png';
import craftpixStreetRatWalkSheetUrl from '../../../assets/processed/characters/craftpix-street-rat-walk-32x32-sheet.png';
import craftpixTopdownBushBlueFlowersUrl from '../../../assets/processed/props/craftpix-topdown-bush-blue-flowers-32x32.png';
import craftpixTopdownBushSimple1Url from '../../../assets/processed/props/craftpix-topdown-bush-simple-1-32x32.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'shared-zone-visuals',
  sprites: {
    'craftpix-street-rat-walk-32x32-sheet': craftpixStreetRatWalkSheetUrl,
    'craftpix-street-cat-1-walk-48x48-sheet': craftpixStreetCat1WalkSheetUrl,
    'craftpix-street-dog-1-walk-48x48-sheet': craftpixStreetDog1WalkSheetUrl,
    'craftpix-green-zone-stone-6-70x44': craftpixGreenZoneStone6Url,
    'craftpix-green-zone-fountain-1-72x72': craftpixGreenZoneFountain1Url,
    'craftpix-topdown-bush-blue-flowers-32x32':
      craftpixTopdownBushBlueFlowersUrl,
    'craftpix-topdown-bush-simple-1-32x32': craftpixTopdownBushSimple1Url,
    'craftpix-cloud-gray-shape-2-190x46': craftpixCloudGrayShape2Url,
    'craftpix-loot-envelope-32x32': craftpixLootEnvelopeUrl,
  },
};

export default pack;

import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import craftpixGreenZoneStone6Url from '../../../assets/processed/props/craftpix-green-zone-stone-6-70x44.png';
import craftpixLootEnvelopeUrl from '../../../assets/processed/ui/craftpix-loot-envelope-32x32.png';
import craftpixStreetCat1WalkSheetUrl from '../../../assets/processed/characters/craftpix-street-cat-1-walk-48x48-sheet.png';
import craftpixStreetDog1WalkSheetUrl from '../../../assets/processed/characters/craftpix-street-dog-1-walk-48x48-sheet.png';
import craftpixStreetRatWalkSheetUrl from '../../../assets/processed/characters/craftpix-street-rat-walk-32x32-sheet.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'shared-zone-visuals',
  sprites: {
    'craftpix-street-rat-walk-32x32-sheet': craftpixStreetRatWalkSheetUrl,
    'craftpix-street-cat-1-walk-48x48-sheet': craftpixStreetCat1WalkSheetUrl,
    'craftpix-street-dog-1-walk-48x48-sheet': craftpixStreetDog1WalkSheetUrl,
    'craftpix-green-zone-stone-6-70x44': craftpixGreenZoneStone6Url,
    'craftpix-loot-envelope-32x32': craftpixLootEnvelopeUrl,
  },
};

export default pack;

import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import craftpixCloudWhiteShape2Url from '../../../assets/processed/backgrounds/craftpix-cloud-white-shape-2-144x33.png';
import craftpixForestChanterelles1Url from '../../../assets/processed/props/craftpix-forest-chanterelles-1-32x32.png';
import craftpixGreenZoneBush17Url from '../../../assets/processed/props/craftpix-green-zone-bush-17-50x25.png';
import craftpixHuntHareWalkSheetUrl from '../../../assets/processed/characters/craftpix-hunt-hare-walk-32x32-sheet.png';
import craftpixTopdownBushPinkFlowersUrl from '../../../assets/processed/props/craftpix-topdown-bush-pink-flowers-32x32.png';
import craftpixTopdownFern1Url from '../../../assets/processed/props/craftpix-topdown-fern-1-32x32.png';
import craftpixTopdownTreeBroken4Url from '../../../assets/processed/props/craftpix-topdown-tree-broken-4.png';
import craftpixTopdownTreePlain2Url from '../../../assets/processed/props/craftpix-topdown-tree-plain-2.png';
import forestLeaves32x32SheetUrl from '../../../assets/processed/props/bois-de-vincennes-forest-leaves-32x32-sheet.png';
import forestRocks124x124SheetUrl from '../../../assets/processed/props/bois-de-vincennes-forest-rocks-124x124-sheet.png';
import forestTileset32x32Url from '../../../assets/processed/tilesets/bois-de-vincennes-forest-tileset-32x32.png';
import forestTree1Url from '../../../assets/processed/props/bois-de-vincennes-forest-tree-1.png';
import forestTree2Url from '../../../assets/processed/props/bois-de-vincennes-forest-tree-2.png';
import forestTree3Url from '../../../assets/processed/props/bois-de-vincennes-forest-tree-3.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'nature-zone-visuals',
  sprites: {
    'bois-de-vincennes-forest-tileset-32x32': forestTileset32x32Url,
    'bois-de-vincennes-forest-rocks-124x124-sheet': forestRocks124x124SheetUrl,
    'bois-de-vincennes-forest-leaves-32x32-sheet': forestLeaves32x32SheetUrl,
    'bois-de-vincennes-forest-tree-1': forestTree1Url,
    'bois-de-vincennes-forest-tree-2': forestTree2Url,
    'bois-de-vincennes-forest-tree-3': forestTree3Url,
    'craftpix-topdown-tree-plain-2': craftpixTopdownTreePlain2Url,
    'craftpix-topdown-tree-broken-4': craftpixTopdownTreeBroken4Url,
    'craftpix-green-zone-bush-17-50x25': craftpixGreenZoneBush17Url,
    'craftpix-topdown-bush-pink-flowers-32x32':
      craftpixTopdownBushPinkFlowersUrl,
    'craftpix-topdown-fern-1-32x32': craftpixTopdownFern1Url,
    'craftpix-forest-chanterelles-1-32x32': craftpixForestChanterelles1Url,
    'craftpix-cloud-white-shape-2-144x33': craftpixCloudWhiteShape2Url,
    'craftpix-hunt-hare-walk-32x32-sheet': craftpixHuntHareWalkSheetUrl,
  },
};

export default pack;

import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import craftpixStalingradStationRegular1IdleSheetUrl from '../../../assets/processed/characters/craftpix-stalingrad-station-regular-1-idle-128x128-sheet.png';
import craftpixStalingradStationRegular2IdleSheetUrl from '../../../assets/processed/characters/craftpix-stalingrad-station-regular-2-idle-128x128-sheet.png';
import craftpixStalingradStationRegular3IdleSheetUrl from '../../../assets/processed/characters/craftpix-stalingrad-station-regular-3-idle-128x128-sheet.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'metro-zone-visuals',
  sprites: {
    'craftpix-stalingrad-station-regular-1-idle-128x128-sheet':
      craftpixStalingradStationRegular1IdleSheetUrl,
    'craftpix-stalingrad-station-regular-2-idle-128x128-sheet':
      craftpixStalingradStationRegular2IdleSheetUrl,
    'craftpix-stalingrad-station-regular-3-idle-128x128-sheet':
      craftpixStalingradStationRegular3IdleSheetUrl,
  },
};

export default pack;

import type { VisualThemeRuntimeAssetPack } from '../visualTheme';
import playerIdleUrl from '../../../assets/processed/characters/player-polished-pigeon-idle-256x256.png';

const pack: VisualThemeRuntimeAssetPack = {
  id: 'player-startup',
  sprites: {
    'player-polished-pigeon-idle-256x256': playerIdleUrl,
  },
};

export default pack;

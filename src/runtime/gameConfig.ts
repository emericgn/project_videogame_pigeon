import Phaser from 'phaser';
import { BootScene } from '../scenes/BootScene';

export const gameViewport = {
  width: 960,
  height: 540,
} as const;

export function createGameConfig(parent: string): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: gameViewport.width,
    height: gameViewport.height,
    backgroundColor: '#223047',
    pixelArt: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [BootScene],
  };
}

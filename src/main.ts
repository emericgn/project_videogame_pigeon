import Phaser from 'phaser';
import { installAccessibilityMirror } from './runtime/accessibilityMirror';
import { createGameConfig } from './runtime/gameConfig';
import './style.css';

const gameContainer = document.getElementById('game');
const accessibilityMirror = installAccessibilityMirror({
    parent: gameContainer?.parentElement ?? document.body,
});
const game = new Phaser.Game(createGameConfig('game'));

if (import.meta.hot) {
    import.meta.hot.dispose(() => {
        accessibilityMirror.destroy();
        game.destroy(true);
    });
}

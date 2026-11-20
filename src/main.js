import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { InfoScene } from './scenes/InfoScene.js';
import { IntroScene } from './scenes/IntroScene.js';
import { GameScene } from './scenes/GameScene.js';
import { UIScene } from './scenes/UIScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { sfx } from './audio/Sfx.js';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from './ui/theme.js';

const game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: COLORS.background,
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false },
  },
  scene: [BootScene, MenuScene, LevelSelectScene, InfoScene, IntroScene, GameScene, UIScene, PauseScene, GameOverScene],
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM' && !event.repeat) sfx.toggleMute();
});

globalThis.__BLACKOUT__ = game;

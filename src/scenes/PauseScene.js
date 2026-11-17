import Phaser from 'phaser';
import { Button, enableKeyboardNavigation } from '../ui/Button.js';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, textStyle } from '../ui/theme.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  create({ levelId }) {
    this.levelId = levelId;
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7).setOrigin(0);
    this.add.text(GAME_WIDTH / 2, 190, 'Пауза', textStyle({ fontSize: '40px', color: COLORS.warm })).setOrigin(0.5);

    const buttons = [
      new Button({ scene: this, x: GAME_WIDTH / 2, y: 290, label: 'Продовжити', onClick: () => this.resume() }),
      new Button({ scene: this, x: GAME_WIDTH / 2, y: 348, label: 'Перезапустити рівень', onClick: () => this.restart() }),
      new Button({ scene: this, x: GAME_WIDTH / 2, y: 406, label: 'У меню', onClick: () => this.toMenu() }),
    ];
    enableKeyboardNavigation(this, buttons);
    this.input.keyboard.on('keydown-ESC', () => this.resume());
  }

  resume() {
    this.scene.stop();
    this.scene.resume('Game');
  }

  restart() {
    this.scene.stop('UI');
    this.scene.stop('Game');
    this.scene.start('Game', { levelId: this.levelId });
  }

  toMenu() {
    this.scene.stop('UI');
    this.scene.stop('Game');
    this.scene.start('Menu');
  }
}

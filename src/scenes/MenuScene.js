import Phaser from 'phaser';
import { LEVEL_COUNT } from '../config.js';
import { getProgress } from '../systems/progressStore.js';
import { addSnow, drawBuilding } from '../ui/backdrop.js';
import { Button, enableKeyboardNavigation } from '../ui/Button.js';
import { COLORS, GAME_HEIGHT, textStyle } from '../ui/theme.js';

const LEFT = 90;

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.cameras.main.fadeIn(300, 0, 0, 0);
    const progress = getProgress();
    const completed = Object.keys(progress.data.stars).length;
    drawBuilding(this, { litFloors: Math.round((completed / LEVEL_COUNT) * 9) });
    addSnow(this);

    const title = this.add.text(LEFT, 110, 'BLACKOUT', textStyle({ fontSize: '76px', color: COLORS.warm, fontStyle: 'bold' }));
    this.tweens.add({
      targets: title,
      alpha: { from: 1, to: 0.35 },
      duration: 70,
      yoyo: true,
      repeat: 2,
      repeatDelay: 40,
      loop: -1,
      loopDelay: 3200,
    });
    this.add.text(LEFT + 4, 200, 'Електрик. Ліхтар. Дев’ять поверхів темряви.', textStyle({ color: COLORS.muted }));

    const buttons = [
      new Button({ scene: this, x: LEFT + 140, y: 290, label: 'Почати', onClick: () => this.startGame() }),
      new Button({ scene: this, x: LEFT + 140, y: 348, label: 'Вибір рівня', onClick: () => this.scene.start('LevelSelect') }),
      new Button({ scene: this, x: LEFT + 140, y: 406, label: 'Керування', onClick: () => this.scene.start('Info', { page: 'controls' }) }),
      new Button({ scene: this, x: LEFT + 140, y: 464, label: 'Автори', onClick: () => this.scene.start('Info', { page: 'credits' }) }),
    ];
    enableKeyboardNavigation(this, buttons);

    this.add.text(LEFT, GAME_HEIGHT - 40, 'M — вимкнути / увімкнути звук', textStyle({ fontSize: '14px', color: COLORS.muted }));
  }

  startGame() {
    this.scene.start('Intro', { levelId: 1 });
  }
}

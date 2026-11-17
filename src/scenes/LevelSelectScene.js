import Phaser from 'phaser';
import { LEVELS } from '../config.js';
import { formatTime } from '../systems/ScoreSystem.js';
import { getProgress } from '../systems/progressStore.js';
import { starsLabel } from '../ui/backdrop.js';
import { Button, enableKeyboardNavigation } from '../ui/Button.js';
import { COLORS, GAME_WIDTH, textStyle } from '../ui/theme.js';

const ROW_HEIGHT = 70;
const TOP = 150;

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelect');
  }

  create() {
    const progress = getProgress();
    this.add.text(GAME_WIDTH / 2, 70, 'Вибір рівня', textStyle({ fontSize: '36px', color: COLORS.warm })).setOrigin(0.5);

    const buttons = LEVELS.map((level, index) => {
      const y = TOP + index * ROW_HEIGHT;
      const isUnlocked = progress.isUnlocked(level.id);
      const label = isUnlocked ? `${level.id}. ${level.name}` : `${level.id}. ▒▒▒▒▒▒`;
      const button = new Button({
        scene: this,
        x: GAME_WIDTH / 2 - 110,
        y,
        width: 360,
        label,
        isEnabled: isUnlocked,
        onClick: () => this.scene.start('Intro', { levelId: level.id }),
      });
      const stars = progress.starsFor(level.id);
      const best = progress.bestTimeFor(level.id);
      this.add.text(GAME_WIDTH / 2 + 90, y - 12, starsLabel(stars), textStyle({ fontSize: '22px', color: stars ? COLORS.warm : COLORS.muted }));
      if (best !== null) this.add.text(GAME_WIDTH / 2 + 190, y - 9, formatTime(best), textStyle({ fontSize: '16px', color: COLORS.muted }));
      return button;
    });

    const back = new Button({ scene: this, x: GAME_WIDTH / 2, y: TOP + LEVELS.length * ROW_HEIGHT + 20, label: 'Назад', onClick: () => this.scene.start('Menu') });
    enableKeyboardNavigation(this, [...buttons, back]);
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('Menu'));
  }
}

import Phaser from 'phaser';
import { formatTime, MAX_STARS } from '../systems/ScoreSystem.js';
import { Button, enableKeyboardNavigation } from '../ui/Button.js';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, textStyle } from '../ui/theme.js';

const DEFEAT_REASONS = {
  battery: 'Ліхтар згас. У темряві далі не пройти.',
  timer: 'Стартер генератора охолов. Час вийшов.',
};

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create(data) {
    this.result = data;
    this.cameras.main.fadeIn(350, 0, 0, 0);
    if (data.isVictory) this.showVictory(data);
    else this.showDefeat(data);
  }

  showVictory({ levelId, stars, charge, time, isNewBestStars, isLastLevel }) {
    this.add.text(GAME_WIDTH / 2, 110, 'Світло відновлено!', textStyle({ fontSize: '40px', color: COLORS.green })).setOrigin(0.5);

    for (let i = 0; i < MAX_STARS; i++) {
      const isEarned = i < stars;
      const star = this.add
        .text(GAME_WIDTH / 2 + (i - 1) * 80, 210, '★', textStyle({ fontSize: '64px', color: isEarned ? COLORS.warm : '#2a3553' }))
        .setOrigin(0.5)
        .setScale(isEarned ? 0 : 1);
      if (isEarned) this.tweens.add({ targets: star, scale: 1, duration: 320, delay: 250 + i * 220, ease: 'Back.out' });
    }

    const details = [`Час: ${formatTime(time)}`, `Залишок заряду: ${Math.ceil(charge)}`];
    if (isNewBestStars) details.push('Новий рекорд зірок!');
    this.add.text(GAME_WIDTH / 2, 300, details.join('\n'), textStyle({ fontSize: '20px', align: 'center', lineSpacing: 8 })).setOrigin(0.5, 0);

    const nextLabel = isLastLevel ? 'Фінал' : 'Наступний рівень';
    const next = isLastLevel ? () => this.scene.start('Intro', { isEnding: true }) : () => this.scene.start('Intro', { levelId: levelId + 1 });
    const buttons = [
      new Button({ scene: this, x: GAME_WIDTH / 2, y: GAME_HEIGHT - 200, label: nextLabel, onClick: next }),
      new Button({ scene: this, x: GAME_WIDTH / 2, y: GAME_HEIGHT - 142, label: 'Переграти', onClick: () => this.retry() }),
      new Button({ scene: this, x: GAME_WIDTH / 2, y: GAME_HEIGHT - 84, label: 'У меню', onClick: () => this.scene.start('Menu') }),
    ];
    enableKeyboardNavigation(this, buttons);
  }

  showDefeat({ reason }) {
    this.add.text(GAME_WIDTH / 2, 170, 'Темрява перемогла', textStyle({ fontSize: '40px', color: COLORS.red })).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 240, DEFEAT_REASONS[reason] ?? '', textStyle({ fontSize: '20px', color: COLORS.muted })).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 280, 'Пройдені рівні та зірки збережено.', textStyle({ fontSize: '16px', color: COLORS.muted })).setOrigin(0.5);

    const buttons = [
      new Button({ scene: this, x: GAME_WIDTH / 2, y: 380, label: 'Спробувати знову', onClick: () => this.retry() }),
      new Button({ scene: this, x: GAME_WIDTH / 2, y: 438, label: 'У меню', onClick: () => this.scene.start('Menu') }),
    ];
    enableKeyboardNavigation(this, buttons);
  }

  retry() {
    this.scene.start('Game', { levelId: this.result.levelId });
  }
}

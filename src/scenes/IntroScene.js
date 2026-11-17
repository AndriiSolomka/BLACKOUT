import Phaser from 'phaser';
import { STORY, levelById } from '../config.js';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, textStyle } from '../ui/theme.js';

const LINE_DELAY_MS = 900;
const INPUT_UNLOCK_MS = 400;

export class IntroScene extends Phaser.Scene {
  constructor() {
    super('Intro');
  }

  create({ levelId, isEnding = false }) {
    this.levelId = levelId;
    this.isEnding = isEnding;
    this.isLeaving = false;
    const heading = isEnding ? 'Світло є' : `Рівень ${levelId}. ${levelById(levelId).name}`;
    const lines = isEnding ? STORY.ending : STORY.levels[levelId];

    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.add.text(GAME_WIDTH / 2, 170, heading, textStyle({ fontSize: '30px', color: COLORS.warm })).setOrigin(0.5);
    lines.forEach((line, index) => {
      const text = this.add
        .text(GAME_WIDTH / 2, 250 + index * 44, line, textStyle({ fontSize: '19px', align: 'center', wordWrap: { width: 760 } }))
        .setOrigin(0.5)
        .setAlpha(0);
      this.tweens.add({ targets: text, alpha: 1, duration: 600, delay: 300 + index * LINE_DELAY_MS });
    });

    const prompt = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 70, 'Натисни будь-яку клавішу', textStyle({ fontSize: '16px', color: COLORS.muted }))
      .setOrigin(0.5)
      .setAlpha(0);
    this.tweens.add({ targets: prompt, alpha: 1, duration: 500, delay: 300 + lines.length * LINE_DELAY_MS, yoyo: true, repeat: -1, hold: 600 });

    this.time.delayedCall(INPUT_UNLOCK_MS, () => {
      this.input.keyboard.once('keydown', () => this.next());
      this.input.once('pointerup', () => this.next());
    });
  }

  next() {
    if (this.isLeaving) return;
    this.isLeaving = true;
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (this.isEnding) return this.scene.start('Menu');
      return this.scene.start('Game', { levelId: this.levelId });
    });
  }
}

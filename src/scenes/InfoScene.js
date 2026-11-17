import Phaser from 'phaser';
import { Button, enableKeyboardNavigation } from '../ui/Button.js';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, textStyle } from '../ui/theme.js';

const CONTROLS = [
  ['W A S D / стрілки', 'рух'],
  ['миша', 'поворот конуса ліхтаря'],
  ['F / права кнопка миші', 'увімкнути / вимкнути ліхтар'],
  ['E', 'взяти, вставити запобіжник, відчинити двері'],
  ['E (нічого поруч)', 'покласти предмет з рук'],
  ['Shift', 'біг (витрачає витривалість)'],
  ['Esc', 'пауза'],
  ['R', 'перезапустити рівень'],
  ['M', 'звук'],
];

const CREDITS = [
  ['Ткаченко Зеновія', 'геймдизайн, рівні, баланс, координація'],
  ['Соломка Андрій', 'ігровий цикл, світло, батарея, сутності'],
  ['Юр’єв Ілля', 'меню, HUD, звук, тестування'],
  ['', ''],
  ['Рушій', 'Phaser 3.90.0'],
  ['Графіка', 'власний піксель-арт (CC0), tools/build-sprites.mjs'],
  ['Звук', 'синтез у браузері через Web Audio'],
  ['Розробка', 'за участю Claude (Anthropic)'],
];

const PAGES = {
  controls: { title: 'Керування', rows: CONTROLS },
  credits: { title: 'Автори', rows: CREDITS },
};

export class InfoScene extends Phaser.Scene {
  constructor() {
    super('Info');
  }

  create({ page = 'controls' } = {}) {
    const { title, rows } = PAGES[page];
    this.add.text(GAME_WIDTH / 2, 70, title, textStyle({ fontSize: '36px', color: COLORS.warm })).setOrigin(0.5);
    rows.forEach(([left, right], index) => {
      const y = 140 + index * 40;
      this.add.text(GAME_WIDTH / 2 - 20, y, left, textStyle({ color: COLORS.warm })).setOrigin(1, 0);
      this.add.text(GAME_WIDTH / 2 + 20, y, right, textStyle());
    });

    const back = new Button({ scene: this, x: GAME_WIDTH / 2, y: GAME_HEIGHT - 70, label: 'Назад', onClick: () => this.scene.start('Menu') });
    enableKeyboardNavigation(this, [back]);
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('Menu'));
  }
}

import Phaser from 'phaser';
import { sfx } from '../audio/Sfx.js';
import { COLORS, textStyle } from './theme.js';

const WIDTH = 280;
const HEIGHT = 46;

export class Button extends Phaser.GameObjects.Container {
  constructor({ scene, x, y, label, onClick, width = WIDTH, isEnabled = true }) {
    super(scene, x, y);
    this.onClick = onClick;
    this.isEnabled = isEnabled;
    this.isFocused = false;

    this.bg = scene.add.rectangle(0, 0, width, HEIGHT, COLORS.panel).setStrokeStyle(2, COLORS.panelBorder);
    this.label = scene.add.text(0, 0, label, textStyle({ fontSize: '20px' })).setOrigin(0.5);
    this.add([this.bg, this.label]);
    this.setSize(width, HEIGHT);
    scene.add.existing(this);

    if (!isEnabled) {
      this.label.setColor(COLORS.muted);
      return;
    }
    this.setInteractive({ useHandCursor: true });
    this.on('pointerover', () => this.setFocused(true));
    this.on('pointerout', () => this.setFocused(false));
    this.on('pointerup', () => this.press());
  }

  setFocused(isFocused) {
    this.isFocused = isFocused;
    this.bg.setStrokeStyle(2, isFocused ? COLORS.warmHex : COLORS.panelBorder);
    this.label.setColor(isFocused ? COLORS.warm : COLORS.text);
    return this;
  }

  press() {
    if (!this.isEnabled) return;
    sfx.click();
    this.onClick();
  }
}

export function enableKeyboardNavigation(scene, buttons) {
  const enabled = buttons.filter((button) => button.isEnabled);
  if (enabled.length === 0) return;
  let index = 0;
  const focus = (next) => {
    enabled[index].setFocused(false);
    index = (next + enabled.length) % enabled.length;
    enabled[index].setFocused(true);
  };
  enabled[0].setFocused(true);
  enabled.forEach((button, i) => button.on('pointerover', () => focus(i)));
  scene.input.keyboard.on('keydown-UP', () => focus(index - 1));
  scene.input.keyboard.on('keydown-DOWN', () => focus(index + 1));
  scene.input.keyboard.on('keydown-W', () => focus(index - 1));
  scene.input.keyboard.on('keydown-S', () => focus(index + 1));
  scene.input.keyboard.on('keydown-ENTER', () => enabled[index].press());
  scene.input.keyboard.on('keydown-SPACE', () => enabled[index].press());
}

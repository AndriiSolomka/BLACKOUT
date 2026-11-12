import Phaser from 'phaser';
import { DEPTH, FRAME, SPRITES } from './frames.js';

const LED_BROKEN = 0xff4b4b;
const LED_FIXED = 0x4fdc7a;

export class Panel extends Phaser.Physics.Arcade.Image {
  constructor({ scene, x, y, id, section }) {
    super(scene, x, y, SPRITES, FRAME.panelEmpty);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(24, 22).setOffset(4, 4);
    this.panelId = id;
    this.section = section;
    this.isFixed = false;

    this.led = scene.add.circle(x + 9, y - 11, 2.5, LED_BROKEN).setDepth(DEPTH.markers);
    this.ledTween = scene.tweens.add({ targets: this.led, alpha: 0.15, duration: 520, yoyo: true, repeat: -1 });
  }

  markFixed() {
    this.isFixed = true;
    this.setFrame(FRAME.panelFixed);
    this.ledTween.stop();
    this.led.setFillStyle(LED_FIXED).setAlpha(1);
  }
}

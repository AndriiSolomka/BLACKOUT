import Phaser from 'phaser';
import { DEPTH, FRAME, SPRITES } from './frames.js';

export class Battery extends Phaser.Physics.Arcade.Image {
  constructor({ scene, x, y }) {
    super(scene, x, y, SPRITES, FRAME.battery);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(16, 24).setOffset(8, 4);
    scene.tweens.add({ targets: this, scale: 1.12, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}

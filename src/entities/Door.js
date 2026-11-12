import Phaser from 'phaser';
import { DEPTH, FRAME, SPRITES } from './frames.js';

export class Door extends Phaser.Physics.Arcade.Image {
  constructor({ scene, x, y }) {
    super(scene, x, y, SPRITES, FRAME.door);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
  }

  open() {
    this.body.enable = false;
    this.scene.tweens.add({ targets: this, alpha: 0, scaleX: 0.2, duration: 260, onComplete: () => this.destroy() });
  }
}

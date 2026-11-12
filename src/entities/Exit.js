import Phaser from 'phaser';
import { DEPTH, FRAME, SPRITES } from './frames.js';

export class Exit extends Phaser.Physics.Arcade.Image {
  constructor({ scene, x, y }) {
    super(scene, x, y, SPRITES, FRAME.exitClosed);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(20, 20).setOffset(6, 6);
    this.isOpen = false;
  }

  open() {
    this.isOpen = true;
    this.setFrame(FRAME.exitOpen);
    this.marker = this.scene.add.circle(this.x, this.y - 20, 3, 0x4fdc7a).setDepth(DEPTH.markers);
    this.scene.tweens.add({ targets: this.marker, y: this.y - 26, alpha: 0.3, duration: 500, yoyo: true, repeat: -1 });
  }
}

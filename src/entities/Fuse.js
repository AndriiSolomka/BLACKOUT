import Phaser from 'phaser';
import { DEPTH, FRAME, SPRITES } from './frames.js';
import { ITEM_FUSE } from '../systems/FuseSystem.js';

export class Fuse extends Phaser.Physics.Arcade.Image {
  constructor({ scene, x, y, id }) {
    super(scene, x, y, SPRITES, FRAME.fuse);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.itemType = ITEM_FUSE;
    this.itemId = id;
    scene.tweens.add({ targets: this, scale: 1.12, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}

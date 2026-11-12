import Phaser from 'phaser';
import { DEPTH, FRAME, SPRITES } from './frames.js';
import { ITEM_KEY } from '../systems/FuseSystem.js';

export class Key extends Phaser.Physics.Arcade.Image {
  constructor({ scene, x, y, id }) {
    super(scene, x, y, SPRITES, FRAME.key);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.itemType = ITEM_KEY;
    this.itemId = id;
    scene.tweens.add({ targets: this, scale: 1.12, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}

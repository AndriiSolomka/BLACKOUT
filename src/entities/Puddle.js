import Phaser from 'phaser';
import { DEPTH, FRAME, SPRITES } from './frames.js';

export function createPuddleAnimations(anims) {
  if (anims.exists('puddle-spark')) return;
  anims.create({
    key: 'puddle-spark',
    frames: anims.generateFrameNumbers(SPRITES, { frames: [FRAME.puddleA, FRAME.puddleB] }),
    frameRate: 4,
    repeat: -1,
  });
}

export class Puddle extends Phaser.Physics.Arcade.Sprite {
  constructor({ scene, x, y }) {
    super(scene, x, y, SPRITES, FRAME.puddleA);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items - 1);
    this.body.setSize(26, 22).setOffset(3, 5);
    this.anims.play('puddle-spark');
  }
}

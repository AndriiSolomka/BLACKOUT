import Phaser from 'phaser';
import { DEPTH, FRAME, SPRITES } from './frames.js';
import { RAT_PROWL, RatBrain } from './RatBrain.js';

export function createRatAnimations(anims) {
  if (anims.exists('rat-run')) return;
  anims.create({
    key: 'rat-run',
    frames: anims.generateFrameNumbers(SPRITES, { frames: [FRAME.ratA, FRAME.ratB] }),
    frameRate: 10,
    repeat: -1,
  });
}

export class Rat extends Phaser.Physics.Arcade.Sprite {
  constructor({ scene, x, y, route, config }) {
    super(scene, x, y, SPRITES, FRAME.ratA);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.actors - 1);
    this.body.setSize(18, 12);
    this.body.setOffset(7, 10);
    this.brain = new RatBrain({ route, ...config });
    this.anims.play('rat-run');
  }

  get behavior() {
    return this.brain.state;
  }

  think({ deltaSeconds, playerPosition, isLit, canChase }) {
    const { vx, vy } = this.brain.update({
      deltaSeconds,
      position: { x: this.x, y: this.y },
      playerPosition,
      isLit,
      canChase,
    });
    this.setVelocity(vx, vy);
    if (vx !== 0 || vy !== 0) this.setRotation(Math.atan2(vy, vx));
    this.anims.timeScale = this.brain.isChasing || this.behavior !== RAT_PROWL ? 1.8 : 1;
  }

  scare() {
    this.brain.scare();
  }
}

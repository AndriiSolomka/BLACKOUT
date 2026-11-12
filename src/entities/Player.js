import Phaser from 'phaser';
import { DEPTH, FRAME, SPRITES } from './frames.js';

const DIRECTIONS = ['right', 'down', 'left', 'up'];
const IDLE_FRAME = {
  down: FRAME.playerDown,
  left: FRAME.playerLeft,
  right: FRAME.playerRight,
  up: FRAME.playerUp,
};

export function createPlayerAnimations(anims) {
  for (const direction of DIRECTIONS) {
    const key = `walk-${direction}`;
    if (anims.exists(key)) continue;
    const start = IDLE_FRAME[direction];
    anims.create({
      key,
      frames: anims.generateFrameNumbers(SPRITES, { frames: [start + 1, start, start + 2, start] }),
      frameRate: 9,
      repeat: -1,
    });
  }
}

function directionForAngle(angle) {
  const index = Math.round(Phaser.Math.Angle.Wrap(angle) / (Math.PI / 2));
  return DIRECTIONS[(index + 4) % 4];
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor({ scene, x, y, bodySize }) {
    super(scene, x, y, SPRITES, FRAME.playerDown);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.actors);
    this.body.setSize(bodySize, bodySize);
    this.body.setOffset((this.width - bodySize) / 2, this.height - bodySize - 2);
    this.setCollideWorldBounds(true);
    this.aimAngle = Math.PI / 2;
    this.invulnerableFor = 0;
    this.knockbackFor = 0;
  }

  get center() {
    return { x: this.x, y: this.y + 4 };
  }

  aimAt(worldPoint) {
    this.aimAngle = Phaser.Math.Angle.Between(this.x, this.y, worldPoint.x, worldPoint.y);
  }

  move({ dx, dy, speed, deltaSeconds }) {
    this.invulnerableFor = Math.max(0, this.invulnerableFor - deltaSeconds);
    this.knockbackFor = Math.max(0, this.knockbackFor - deltaSeconds);
    this.setAlpha(this.invulnerableFor > 0 && Math.floor(this.invulnerableFor * 12) % 2 === 0 ? 0.45 : 1);

    const direction = directionForAngle(this.aimAngle);
    const isMoving = dx !== 0 || dy !== 0;
    if (this.knockbackFor <= 0) {
      const length = Math.hypot(dx, dy) || 1;
      this.setVelocity((dx / length) * speed, (dy / length) * speed);
    }

    if (isMoving) {
      this.anims.play(`walk-${direction}`, true);
      this.anims.timeScale = speed > 150 ? 1.5 : 1;
    } else {
      this.anims.stop();
      this.setFrame(IDLE_FRAME[direction]);
    }
    return isMoving;
  }

  knockBack({ from, force, invulnerability }) {
    const angle = Phaser.Math.Angle.Between(from.x, from.y, this.x, this.y);
    this.setVelocity(Math.cos(angle) * force, Math.sin(angle) * force);
    this.knockbackFor = 0.22;
    this.invulnerableFor = invulnerability;
  }

  get isInvulnerable() {
    return this.invulnerableFor > 0;
  }
}

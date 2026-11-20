import Phaser from 'phaser';
import spritesUrl from '../../assets/sprites/sprites.png';
import tilesUrl from '../../assets/sprites/tiles.png';
import { sfx } from '../audio/Sfx.js';
import { LEVELS } from '../config.js';
import { SPRITES, TILES } from '../entities/frames.js';
import { createPlayerAnimations } from '../entities/Player.js';
import { createRatAnimations } from '../entities/Rat.js';
import { createPuddleAnimations } from '../entities/Puddle.js';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, textStyle } from '../ui/theme.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const label = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Завантаження…', textStyle({ color: COLORS.muted })).setOrigin(0.5);
    this.load.on('progress', (value) => label.setText(`Завантаження… ${Math.round(value * 100)}%`));

    this.load.spritesheet(SPRITES, spritesUrl, { frameWidth: 32, frameHeight: 32 });
    this.load.image(TILES, tilesUrl);
    LEVELS.forEach((level) => this.load.tilemapTiledJSON(level.mapKey, level.tiled));
  }

  create() {
    createPlayerAnimations(this.anims);
    createRatAnimations(this.anims);
    createPuddleAnimations(this.anims);
    if (this.sound.context) sfx.attach(this.sound.context);
    this.scene.start('Menu');
  }
}

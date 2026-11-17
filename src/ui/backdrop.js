import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from './theme.js';

const WINDOW_COLUMNS = 9;
const WINDOW_ROWS = 9;
const WINDOW_SIZE = 14;
const WINDOW_GAP = 12;

export function drawBuilding(scene, { litFloors = 0 } = {}) {
  const graphics = scene.add.graphics();
  const width = WINDOW_COLUMNS * (WINDOW_SIZE + WINDOW_GAP) + WINDOW_GAP;
  const height = WINDOW_ROWS * (WINDOW_SIZE + WINDOW_GAP) + WINDOW_GAP;
  const left = GAME_WIDTH - width - 60;
  const top = GAME_HEIGHT - height;

  graphics.fillStyle(0x0b0f1c, 1).fillRect(left, top, width, height);
  graphics.fillStyle(0x070a13, 1).fillRect(left + width / 2 - 10, top - 26, 20, 26);
  for (let row = 0; row < WINDOW_ROWS; row++) {
    const isFloorLit = WINDOW_ROWS - row <= litFloors;
    for (let column = 0; column < WINDOW_COLUMNS; column++) {
      const isCandle = !isFloorLit && Phaser.Math.Between(0, 100) < 6;
      const color = isFloorLit ? COLORS.warmHex : isCandle ? 0x6b4a2e : 0x141a2b;
      graphics.fillStyle(color, isFloorLit ? 0.85 : 1);
      graphics.fillRect(
        left + WINDOW_GAP + column * (WINDOW_SIZE + WINDOW_GAP),
        top + WINDOW_GAP + row * (WINDOW_SIZE + WINDOW_GAP),
        WINDOW_SIZE,
        WINDOW_SIZE,
      );
    }
  }
  return graphics;
}

export function addSnow(scene) {
  const flakes = Array.from({ length: 70 }, () =>
    scene.add
      .rectangle(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(0, GAME_HEIGHT), 2, 2, 0x8d99b8)
      .setAlpha(Phaser.Math.FloatBetween(0.2, 0.6)),
  );
  const fall = (_, delta) => {
    for (const flake of flakes) {
      flake.y += delta * 0.03;
      flake.x += Math.sin((flake.y + flake.alpha * 100) / 40) * 0.3;
      if (flake.y > GAME_HEIGHT) flake.setPosition(Phaser.Math.Between(0, GAME_WIDTH), -4);
    }
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, fall);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, fall));
}

export const starsLabel = (stars, max = 3) => '★'.repeat(stars) + '☆'.repeat(max - stars);

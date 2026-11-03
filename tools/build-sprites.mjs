import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createCanvas, encodePng } from './png.mjs';
import { PALETTE, SPRITE_FRAMES, TILE_PAINTERS } from './sprites-src.mjs';

const GRID = 16;
const SCALE = 2;
const FRAME = GRID * SCALE;
const SHEET_COLUMNS = 8;

const outPath = (name) => fileURLToPath(new URL(`../assets/sprites/${name}`, import.meta.url));

function paintCell({ canvas, column, row, colorAt }) {
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const color = colorAt(x, y);
      for (let dy = 0; dy < SCALE; dy++) {
        for (let dx = 0; dx < SCALE; dx++) {
          canvas.setPixel({ x: column * FRAME + x * SCALE + dx, y: row * FRAME + y * SCALE + dy, color });
        }
      }
    }
  }
}

function assertGrid(grid, index) {
  const isValid = grid.length === GRID && grid.every((line) => line.length === GRID);
  if (!isValid) throw new Error(`Sprite frame ${index} must be ${GRID}x${GRID}`);
  for (const line of grid) {
    for (const char of line) {
      if (char !== '.' && PALETTE[char] === undefined) throw new Error(`Unknown palette key "${char}" in frame ${index}`);
    }
  }
}

function buildTiles() {
  const canvas = createCanvas({ width: FRAME * TILE_PAINTERS.length, height: FRAME });
  TILE_PAINTERS.forEach((painter, column) => paintCell({ canvas, column, row: 0, colorAt: painter }));
  writeFileSync(outPath('tiles.png'), encodePng(canvas));
}

function buildSprites() {
  const rows = Math.ceil(SPRITE_FRAMES.length / SHEET_COLUMNS);
  const canvas = createCanvas({ width: FRAME * SHEET_COLUMNS, height: FRAME * rows });
  SPRITE_FRAMES.forEach((grid, index) => {
    assertGrid(grid, index);
    paintCell({
      canvas,
      column: index % SHEET_COLUMNS,
      row: Math.floor(index / SHEET_COLUMNS),
      colorAt: (x, y) => (grid[y][x] === '.' ? null : PALETTE[grid[y][x]]),
    });
  });
  writeFileSync(outPath('sprites.png'), encodePng(canvas));
}

buildTiles();
buildSprites();
console.log(`tiles.png: ${TILE_PAINTERS.length} tiles, sprites.png: ${SPRITE_FRAMES.length} frames`);

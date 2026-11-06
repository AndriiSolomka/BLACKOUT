import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import balance from '../data/balance.json' with { type: 'json' };
import level1 from './levels/level1.mjs';
import level2 from './levels/level2.mjs';
import level3 from './levels/level3.mjs';
import level4 from './levels/level4.mjs';
import level5 from './levels/level5.mjs';

const { tileSize: TILE, mapWidth: WIDTH, mapHeight: HEIGHT } = balance;
const FLOOR_GIDS = { concrete: 1, linoleum: 2, parquet: 3, wet: 4, roof: 5 };
const WALL_FACE_GID = 6;
const WALL_TOP_GID = 7;
const TILE_COUNT = 7;

function buildGrid(level) {
  const floor = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(0));
  const isFloor = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(false));
  for (const [x, y, w, h, type] of level.carve) {
    for (let ty = y; ty < y + h; ty++) {
      for (let tx = x; tx < x + w; tx++) {
        if (tx < 1 || ty < 1 || tx >= WIDTH - 1 || ty >= HEIGHT - 1) {
          throw new Error(`${level.name}: carve out of bounds at ${tx},${ty}`);
        }
        isFloor[ty][tx] = true;
        floor[ty][tx] = FLOOR_GIDS[type ?? level.floor];
      }
    }
  }
  for (const [x, y, w, h] of level.walls ?? []) {
    for (let ty = y; ty < y + h; ty++) {
      for (let tx = x; tx < x + w; tx++) isFloor[ty][tx] = false;
    }
  }
  for (const [x, y, w, h] of level.openings ?? []) {
    for (let ty = y; ty < y + h; ty++) {
      for (let tx = x; tx < x + w; tx++) {
        isFloor[ty][tx] = true;
        floor[ty][tx] ||= FLOOR_GIDS[level.floor];
      }
    }
  }
  return { floor, isFloor };
}

function tileLayers({ floor, isFloor }, level) {
  const floorData = [];
  const wallData = [];
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      if (isFloor[y][x]) {
        floorData.push(floor[y][x]);
        wallData.push(0);
        continue;
      }
      const isFloorBelow = y + 1 < HEIGHT && isFloor[y + 1][x];
      floorData.push(FLOOR_GIDS[level.floor]);
      wallData.push(isFloorBelow ? WALL_FACE_GID : WALL_TOP_GID);
    }
  }
  return { floorData, wallData };
}

const center = ([tx, ty]) => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });

function buildObjects(level) {
  let nextId = 1;
  const point = (type, at, properties) => ({
    id: nextId++,
    name: type,
    type,
    ...center(at),
    width: 0,
    height: 0,
    rotation: 0,
    point: true,
    visible: true,
    ...(properties ? { properties } : {}),
  });

  const objects = [
    point('player', level.start),
    point('exit', level.exit),
    ...level.panels.map(({ at, section }) => point('panel', at, [{ name: 'section', type: 'string', value: section }])),
    ...level.fuses.map((at) => point('fuse', at)),
    ...(level.batteries ?? []).map((at) => point('battery', at)),
    ...(level.keys ?? []).map((at) => point('key', at)),
    ...(level.doors ?? []).map((at) => point('door', at)),
    ...(level.puddles ?? []).map((at) => point('puddle', at)),
    ...(level.rats ?? []).map((route) => {
      const origin = center(route[0]);
      return {
        id: nextId++,
        name: 'rat',
        type: 'rat',
        ...origin,
        width: 0,
        height: 0,
        rotation: 0,
        visible: true,
        polyline: route.map((at) => {
          const p = center(at);
          return { x: p.x - origin.x, y: p.y - origin.y };
        }),
      };
    }),
  ];

  const sections = Object.entries(level.sections).flatMap(([name, rects]) =>
    rects.map(([x, y, w, h]) => ({
      id: nextId++,
      name,
      type: 'section',
      x: x * TILE,
      y: y * TILE,
      width: w * TILE,
      height: h * TILE,
      rotation: 0,
      visible: true,
    })),
  );

  return { objects, sections, nextObjectId: nextId };
}

function toTiled(level) {
  const grid = buildGrid(level);
  const { floorData, wallData } = tileLayers(grid, level);
  const { objects, sections, nextObjectId } = buildObjects(level);
  const tiled = {
    compressionlevel: -1,
    width: WIDTH,
    height: HEIGHT,
    infinite: false,
    orientation: 'orthogonal',
    renderorder: 'right-down',
    tiledversion: '1.11.0',
    tilewidth: TILE,
    tileheight: TILE,
    type: 'map',
    version: '1.10',
    nextlayerid: 5,
    nextobjectid: nextObjectId,
    properties: [
      { name: 'id', type: 'int', value: level.id },
      { name: 'name', type: 'string', value: level.name },
    ],
    tilesets: [
      {
        firstgid: 1,
        name: 'tiles',
        image: '../sprites/tiles.png',
        imagewidth: TILE * TILE_COUNT,
        imageheight: TILE,
        tilewidth: TILE,
        tileheight: TILE,
        tilecount: TILE_COUNT,
        columns: TILE_COUNT,
        margin: 0,
        spacing: 0,
      },
    ],
    layers: [
      { id: 1, name: 'floor', type: 'tilelayer', width: WIDTH, height: HEIGHT, x: 0, y: 0, opacity: 1, visible: true, data: floorData },
      { id: 2, name: 'walls', type: 'tilelayer', width: WIDTH, height: HEIGHT, x: 0, y: 0, opacity: 1, visible: true, data: wallData },
      { id: 3, name: 'objects', type: 'objectgroup', draworder: 'topdown', x: 0, y: 0, opacity: 1, visible: true, objects },
      { id: 4, name: 'sections', type: 'objectgroup', draworder: 'topdown', x: 0, y: 0, opacity: 1, visible: true, objects: sections },
    ],
  };
  return { tiled, grid };
}

function preview(level, { isFloor }) {
  const rows = isFloor.map((row) => row.map((floor) => (floor ? '.' : '#')));
  const mark = ([x, y], char) => {
    rows[y][x] = char;
  };
  (level.puddles ?? []).forEach((at) => mark(at, '~'));
  (level.doors ?? []).forEach((at) => mark(at, 'D'));
  (level.keys ?? []).forEach((at) => mark(at, 'k'));
  (level.batteries ?? []).forEach((at) => mark(at, 'b'));
  level.fuses.forEach((at) => mark(at, 'f'));
  level.panels.forEach(({ at }, i) => mark(at, String(i + 1)));
  (level.rats ?? []).forEach((route) => mark(route[0], 'r'));
  mark(level.exit, 'X');
  mark(level.start, 'P');
  return rows.map((row) => row.join('')).join('\n');
}

const levels = [level1, level2, level3, level4, level5];
const shouldPreview = process.argv.includes('--preview');

for (const level of levels) {
  const { tiled, grid } = toTiled(level);
  const file = fileURLToPath(new URL(`../assets/levels/level${level.id}.json`, import.meta.url));
  writeFileSync(file, `${JSON.stringify(tiled, null, 1)}\n`);
  console.log(`level${level.id}.json — ${level.name}`);
  if (shouldPreview) console.log(`${preview(level, grid)}\n`);
}

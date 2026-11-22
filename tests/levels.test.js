import { describe, expect, it } from 'vitest';
import balance from '../data/balance.json';
import story from '../data/story.json';
import level1 from '../assets/levels/level1.json';
import level2 from '../assets/levels/level2.json';
import level3 from '../assets/levels/level3.json';
import level4 from '../assets/levels/level4.json';
import level5 from '../assets/levels/level5.json';
import { loadLevel } from '../src/systems/LevelLoader.js';

const MAPS = [level1, level2, level3, level4, level5];
const NEIGHBOURS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function reachableTiles(level) {
  const blocked = new Set(level.panels.map((panel) => key(level.tileAt(panel.x, panel.y))));
  const start = level.tileAt(level.player.x, level.player.y);
  const seen = new Set([key(start)]);
  const queue = [start];
  while (queue.length > 0) {
    const { tx, ty } = queue.shift();
    for (const [dx, dy] of NEIGHBOURS) {
      const next = { tx: tx + dx, ty: ty + dy };
      const id = key(next);
      if (seen.has(id) || blocked.has(id) || level.isWallTile(next.tx, next.ty)) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  return seen;
}

function key({ tx, ty }) {
  return `${tx},${ty}`;
}

describe.each(MAPS.map((tiled, index) => [index + 1, tiled]))('level %i', (id, tiled) => {
  const level = loadLevel(tiled);
  const reachable = reachableTiles(level);
  const isReachable = (object) => reachable.has(key(level.tileAt(object.x, object.y)));
  const config = balance.levels.find((candidate) => candidate.id === id);

  it('matches the balance sheet', () => {
    expect(level.id).toBe(id);
    expect(level.name).toBe(config.name);
    expect(level.width).toBe(balance.mapWidth);
    expect(level.height).toBe(balance.mapHeight);
    expect(level.tileSize).toBe(balance.tileSize);
  });

  it('has as many fuses as panels', () => {
    expect(level.panels.length).toBeGreaterThan(0);
    expect(level.fuses.length).toBe(level.panels.length);
  });

  it('has a key for every locked door', () => {
    expect(level.keys.length).toBeGreaterThanOrEqual(level.doors.length);
  });

  it('places every object on a floor tile', () => {
    const objects = [level.player, level.exit, ...level.panels, ...level.fuses, ...level.batteries, ...level.keys, ...level.doors, ...level.puddles];
    for (const object of objects) expect(level.isWallAt(object.x, object.y)).toBe(false);
  });

  it('links every panel to a section', () => {
    for (const panel of level.panels) expect(level.sections.get(panel.section)?.length).toBeGreaterThan(0);
  });

  it('lets the player reach every item, door and the exit', () => {
    const targets = [level.exit, ...level.fuses, ...level.batteries, ...level.keys, ...level.doors];
    for (const target of targets) expect(isReachable(target)).toBe(true);
  });

  it('lets the player walk up to every panel', () => {
    for (const panel of level.panels) {
      const { tx, ty } = level.tileAt(panel.x, panel.y);
      const isNextToPanel = NEIGHBOURS.some(([dx, dy]) => reachable.has(key({ tx: tx + dx, ty: ty + dy })));
      expect(isNextToPanel).toBe(true);
    }
  });

  it('keeps rat routes on the floor', () => {
    for (const rat of level.rats) {
      for (let i = 0; i < rat.route.length; i++) {
        const a = rat.route[i];
        const b = rat.route[(i + 1) % rat.route.length];
        for (let t = 0; t <= 1; t += 0.05) {
          expect(level.isWallAt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)).toBe(false);
        }
      }
    }
  });

  it('has an intro text', () => {
    expect(story.levels[id].length).toBeGreaterThanOrEqual(2);
  });
});

describe('progression', () => {
  it('introduces exactly the mechanics planned in the design document', () => {
    const levels = MAPS.map(loadLevel);
    expect(levels.map((level) => level.panels.length)).toEqual([1, 2, 3, 3, 4]);
    expect(balance.levels.map((level) => level.startCharge)).toEqual([100, 100, 110, 110, 120]);
    expect(levels.map((level) => level.batteries.length)).toEqual([1, 2, 2, 3, 3]);
    expect(levels[0].doors).toHaveLength(0);
    expect(levels[1].doors.length).toBeGreaterThan(0);
    expect(levels.slice(0, 2).every((level) => level.rats.length === 0)).toBe(true);
    expect(levels[2].rats.length).toBeGreaterThan(0);
    expect(levels.slice(0, 3).every((level) => level.puddles.length === 0)).toBe(true);
    expect(levels[3].puddles.length).toBeGreaterThan(0);
    expect(balance.levels.filter((level) => level.timer > 0).map((level) => level.id)).toEqual([5]);
  });
});

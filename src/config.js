import balance from '../data/balance.json';
import story from '../data/story.json';
import level1 from '../assets/levels/level1.json';
import level2 from '../assets/levels/level2.json';
import level3 from '../assets/levels/level3.json';
import level4 from '../assets/levels/level4.json';
import level5 from '../assets/levels/level5.json';

const TILED_MAPS = { 1: level1, 2: level2, 3: level3, 4: level4, 5: level5 };

export const BALANCE = balance;
export const STORY = story;

export const LEVELS = balance.levels.map((level) => ({
  ...level,
  mapKey: `level${level.id}`,
  tiled: TILED_MAPS[level.id],
}));

export const LEVEL_COUNT = LEVELS.length;

export const levelById = (id) => LEVELS.find((level) => level.id === id);

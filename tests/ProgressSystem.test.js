import { describe, expect, it } from 'vitest';
import { ProgressSystem } from '../src/systems/ProgressSystem.js';

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
    data,
  };
}

describe('ProgressSystem', () => {
  it('starts with only the first level unlocked', () => {
    const progress = new ProgressSystem({ storage: memoryStorage(), levelCount: 5 });
    expect(progress.isUnlocked(1)).toBe(true);
    expect(progress.isUnlocked(2)).toBe(false);
  });

  it('unlocks the next level and remembers stars', () => {
    const storage = memoryStorage();
    const progress = new ProgressSystem({ storage, levelCount: 5 });
    progress.completeLevel({ levelId: 1, stars: 2, time: 80 });
    const reloaded = new ProgressSystem({ storage, levelCount: 5 });
    expect(reloaded.isUnlocked(2)).toBe(true);
    expect(reloaded.starsFor(1)).toBe(2);
    expect(reloaded.bestTimeFor(1)).toBe(80);
  });

  it('keeps the best result when replaying', () => {
    const progress = new ProgressSystem({ storage: memoryStorage(), levelCount: 5 });
    progress.completeLevel({ levelId: 1, stars: 3, time: 90 });
    const { isNewBestStars } = progress.completeLevel({ levelId: 1, stars: 1, time: 60 });
    expect(isNewBestStars).toBe(false);
    expect(progress.starsFor(1)).toBe(3);
    expect(progress.bestTimeFor(1)).toBe(60);
  });

  it('never unlocks past the last level', () => {
    const progress = new ProgressSystem({ storage: memoryStorage(), levelCount: 2 });
    progress.completeLevel({ levelId: 2, stars: 1, time: 10 });
    expect(progress.data.unlocked).toBe(2);
  });

  it('survives broken or missing storage', () => {
    const broken = { getItem: () => '{not json', setItem: () => { throw new Error('quota'); } };
    const progress = new ProgressSystem({ storage: broken, levelCount: 5 });
    expect(progress.isUnlocked(1)).toBe(true);
    expect(() => progress.completeLevel({ levelId: 1, stars: 1, time: 1 })).not.toThrow();
    expect(new ProgressSystem({ storage: null, levelCount: 5 }).isUnlocked(1)).toBe(true);
  });
});

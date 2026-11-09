const STORAGE_KEY = 'blackout.progress.v1';

const EMPTY_PROGRESS = { unlocked: 1, stars: {}, bestTimes: {} };

function safeStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export class ProgressSystem {
  constructor({ storage = safeStorage(), levelCount }) {
    this.storage = storage;
    this.levelCount = levelCount;
    this.data = this.load();
  }

  load() {
    try {
      const raw = this.storage?.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(EMPTY_PROGRESS);
      const parsed = JSON.parse(raw);
      return {
        unlocked: Math.min(Math.max(Number(parsed.unlocked) || 1, 1), this.levelCount),
        stars: parsed.stars ?? {},
        bestTimes: parsed.bestTimes ?? {},
      };
    } catch {
      return structuredClone(EMPTY_PROGRESS);
    }
  }

  save() {
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      return false;
    }
    return true;
  }

  isUnlocked(levelId) {
    return levelId <= this.data.unlocked;
  }

  starsFor(levelId) {
    return this.data.stars[levelId] ?? 0;
  }

  bestTimeFor(levelId) {
    return this.data.bestTimes[levelId] ?? null;
  }

  completeLevel({ levelId, stars, time }) {
    const isNewBestStars = stars > this.starsFor(levelId);
    if (isNewBestStars) this.data.stars[levelId] = stars;
    const best = this.bestTimeFor(levelId);
    if (best === null || time < best) this.data.bestTimes[levelId] = time;
    this.data.unlocked = Math.min(this.levelCount, Math.max(this.data.unlocked, levelId + 1));
    this.save();
    return { isNewBestStars };
  }

  reset() {
    this.data = structuredClone(EMPTY_PROGRESS);
    this.save();
  }
}

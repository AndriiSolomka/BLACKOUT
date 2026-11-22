import { describe, expect, it } from 'vitest';
import balance from '../data/balance.json';
import { formatTime, starsForCharge } from '../src/systems/ScoreSystem.js';

const stars = (charge) => starsForCharge({ charge, thresholds: balance.stars });

describe('ScoreSystem', () => {
  it.each([
    [150, 3],
    [60.5, 3],
    [61, 3],
    [60, 2],
    [31, 2],
    [30, 1],
    [0.1, 1],
    [0, 0],
  ])('charge %s gives %s stars', (charge, expected) => {
    expect(stars(charge)).toBe(expected);
  });

  it('formats seconds as m:ss', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65.9)).toBe('1:05');
    expect(formatTime(240)).toBe('4:00');
    expect(formatTime(-3)).toBe('0:00');
  });
});

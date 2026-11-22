import { describe, expect, it } from 'vitest';
import balance from '../data/balance.json';
import { StaminaSystem } from '../src/systems/StaminaSystem.js';

const run = (stamina, seconds, { wantsToRun = true, isMoving = true } = {}) => {
  let isRunning = false;
  for (let t = 0; t < seconds; t += 0.05) isRunning = stamina.update({ deltaSeconds: 0.05, wantsToRun, isMoving });
  return isRunning;
};

describe('StaminaSystem', () => {
  it('runs out after about three seconds of running', () => {
    const stamina = new StaminaSystem(balance.stamina);
    expect(run(stamina, 2.9)).toBe(true);
    expect(run(stamina, 0.2)).toBe(false);
    expect(stamina.isExhausted).toBe(true);
  });

  it('does not run while standing still', () => {
    const stamina = new StaminaSystem(balance.stamina);
    expect(run(stamina, 1, { isMoving: false })).toBe(false);
    expect(stamina.value).toBe(1);
  });

  it('recovers fully in six seconds', () => {
    const stamina = new StaminaSystem(balance.stamina);
    run(stamina, 3.1);
    run(stamina, 6.05, { wantsToRun: false });
    expect(stamina.value).toBe(1);
  });

  it('stays exhausted until enough stamina is back', () => {
    const stamina = new StaminaSystem(balance.stamina);
    run(stamina, 3.1);
    run(stamina, 1, { wantsToRun: false });
    expect(run(stamina, 0.05)).toBe(false);
    run(stamina, 1, { wantsToRun: false });
    expect(run(stamina, 0.05)).toBe(true);
  });
});

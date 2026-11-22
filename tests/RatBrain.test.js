import { describe, expect, it } from 'vitest';
import balance from '../data/balance.json';
import { RAT_FLEE, RAT_PROWL, RatBrain } from '../src/entities/RatBrain.js';

const route = [
  { x: 0, y: 0 },
  { x: 100, y: 0 },
];
const far = { x: 1000, y: 1000 };
const createRat = () => new RatBrain({ route, ...balance.rat });

describe('RatBrain', () => {
  it('patrols its route in the dark', () => {
    const rat = createRat();
    const { vx, vy } = rat.update({ deltaSeconds: 0.1, position: { x: 0, y: 0 }, playerPosition: far, isLit: false });
    expect(rat.state).toBe(RAT_PROWL);
    expect(vx).toBeCloseTo(balance.rat.patrolSpeed);
    expect(vy).toBeCloseTo(0);
  });

  it('moves to the next waypoint and loops', () => {
    const rat = createRat();
    rat.update({ deltaSeconds: 0.1, position: { x: 100, y: 0 }, playerPosition: far, isLit: false });
    expect(rat.waypointIndex).toBe(0);
  });

  it('attacks a nearby player in the dark', () => {
    const rat = createRat();
    const { vx } = rat.update({ deltaSeconds: 0.1, position: { x: 50, y: 0 }, playerPosition: { x: 0, y: 0 }, isLit: false });
    expect(rat.isChasing).toBe(true);
    expect(vx).toBeCloseTo(-balance.rat.chaseSpeed);
  });

  it('does not chase when the player stands in a lit section', () => {
    const rat = createRat();
    rat.update({ deltaSeconds: 0.1, position: { x: 50, y: 0 }, playerPosition: { x: 0, y: 0 }, isLit: false, canChase: false });
    expect(rat.isChasing).toBe(false);
  });

  it('flees from the player when caught in the flashlight beam', () => {
    const rat = createRat();
    const { vx } = rat.update({ deltaSeconds: 0.1, position: { x: 50, y: 0 }, playerPosition: { x: 0, y: 0 }, isLit: true });
    expect(rat.state).toBe(RAT_FLEE);
    expect(vx).toBeCloseTo(balance.rat.fleeSpeed);
  });

  it('returns to prowling some time after leaving the light', () => {
    const rat = createRat();
    const position = { x: 50, y: 0 };
    rat.update({ deltaSeconds: 0.1, position, playerPosition: far, isLit: true });
    rat.update({ deltaSeconds: balance.rat.fleeTime / 2, position, playerPosition: far, isLit: false });
    expect(rat.state).toBe(RAT_FLEE);
    rat.update({ deltaSeconds: balance.rat.fleeTime, position, playerPosition: far, isLit: false });
    expect(rat.state).toBe(RAT_PROWL);
  });
});

import { describe, expect, it } from 'vitest';
import { FuseSystem, ITEM_FUSE, ITEM_KEY } from '../src/systems/FuseSystem.js';

const fuse = (id) => ({ type: ITEM_FUSE, id });
const key = (id) => ({ type: ITEM_KEY, id });

describe('FuseSystem', () => {
  it('lets the player carry only one item', () => {
    const system = new FuseSystem({ panelIds: [1, 2] });
    expect(system.pickUp(fuse(10))).toBe(true);
    expect(system.pickUp(fuse(11))).toBe(false);
    expect(system.pickUp(key(12))).toBe(false);
    expect(system.carried).toEqual(fuse(10));
  });

  it('fixes a panel when a fuse is inserted and frees the hands', () => {
    const system = new FuseSystem({ panelIds: [1, 2] });
    system.pickUp(fuse(10));
    expect(system.insertFuse(1)).toBe(true);
    expect(system.isFixed(1)).toBe(true);
    expect(system.fixedCount).toBe(1);
    expect(system.isHandsFull).toBe(false);
  });

  it('does not count a second insertion into the same panel', () => {
    const system = new FuseSystem({ panelIds: [1, 2] });
    system.pickUp(fuse(10));
    system.insertFuse(1);
    system.pickUp(fuse(11));
    expect(system.insertFuse(1)).toBe(false);
    expect(system.fixedCount).toBe(1);
    expect(system.carried).toEqual(fuse(11));
  });

  it('does not fix a panel without a fuse in hand', () => {
    const system = new FuseSystem({ panelIds: [1] });
    expect(system.insertFuse(1)).toBe(false);
    system.pickUp(key(5));
    expect(system.insertFuse(1)).toBe(false);
    expect(system.fixedCount).toBe(0);
  });

  it('ignores unknown panels', () => {
    const system = new FuseSystem({ panelIds: [1] });
    system.pickUp(fuse(10));
    expect(system.insertFuse(99)).toBe(false);
  });

  it('reports all panels fixed only when every panel has a fuse', () => {
    const system = new FuseSystem({ panelIds: [1, 2] });
    system.pickUp(fuse(10));
    system.insertFuse(1);
    expect(system.allFixed).toBe(false);
    system.pickUp(fuse(11));
    system.insertFuse(2);
    expect(system.allFixed).toBe(true);
  });

  it('consumes a key when opening a door', () => {
    const system = new FuseSystem({ panelIds: [1] });
    expect(system.useKey()).toBe(false);
    system.pickUp(key(3));
    expect(system.useKey()).toBe(true);
    expect(system.isHandsFull).toBe(false);
  });

  it('drops the carried item', () => {
    const system = new FuseSystem({ panelIds: [1] });
    system.pickUp(fuse(10));
    expect(system.drop()).toEqual(fuse(10));
    expect(system.drop()).toBeNull();
  });
});

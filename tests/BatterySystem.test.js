import { describe, expect, it } from 'vitest';
import balance from '../data/balance.json';
import { BatterySystem } from '../src/systems/BatterySystem.js';

const createBattery = (charge = 100) =>
  new BatterySystem({ charge, max: balance.battery.max, drainPerSecond: balance.battery.drainPerSecond });

describe('BatterySystem', () => {
  it('starts with the flashlight off', () => {
    const battery = createBattery();
    expect(battery.isOn).toBe(false);
    expect(battery.charge).toBe(100);
  });

  it('drains 2.5 units per second while the flashlight is on', () => {
    const battery = createBattery();
    battery.setOn(true);
    battery.update(4);
    expect(battery.charge).toBeCloseTo(90);
  });

  it('does not drain while the flashlight is off', () => {
    const battery = createBattery();
    battery.update(40);
    expect(battery.charge).toBe(100);
  });

  it('drains evenly in small steps', () => {
    const battery = createBattery();
    battery.setOn(true);
    for (let i = 0; i < 600; i++) battery.update(1 / 60);
    expect(battery.charge).toBeCloseTo(75, 5);
  });

  it('never goes below zero and switches the flashlight off when empty', () => {
    const battery = createBattery(5);
    battery.setOn(true);
    battery.update(100);
    expect(battery.charge).toBe(0);
    expect(battery.isDepleted).toBe(true);
    expect(battery.isOn).toBe(false);
  });

  it('cannot be switched on when empty', () => {
    const battery = createBattery(0);
    expect(battery.toggle()).toBe(false);
  });

  it('adds the pickup bonus but never above the maximum', () => {
    const battery = createBattery(100);
    battery.add(balance.battery.pickupBonus);
    expect(battery.charge).toBe(125);
    battery.add(1000);
    expect(battery.charge).toBe(balance.battery.max);
  });

  it('clamps the starting charge to the maximum', () => {
    expect(createBattery(9999).charge).toBe(balance.battery.max);
  });

  it('takes damage from hazards down to zero', () => {
    const battery = createBattery(12);
    battery.damage(balance.rat.penalty);
    expect(battery.charge).toBe(2);
    battery.damage(balance.puddle.penalty);
    expect(battery.charge).toBe(0);
    expect(battery.isDepleted).toBe(true);
  });
});

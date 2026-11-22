import { describe, expect, it } from 'vitest';
import { angleDifference, castCone, castRay, degToRad, pointInPolygon, pointInRects } from '../src/systems/lightGeometry.js';

const openSpace = () => false;
const wallAtX = (wallX) => (x) => x >= wallX;

describe('lightGeometry', () => {
  it('casts a ray to its full length in open space', () => {
    const hit = castRay({ origin: { x: 0, y: 0 }, angle: 0, length: 260, isBlocked: openSpace });
    expect(hit.x).toBeCloseTo(260);
    expect(hit.distance).toBe(260);
  });

  it('stops a ray shortly after it hits a wall', () => {
    const hit = castRay({ origin: { x: 0, y: 0 }, angle: 0, length: 260, isBlocked: wallAtX(100) });
    expect(hit.x).toBeGreaterThanOrEqual(100);
    expect(hit.x).toBeLessThan(120);
  });

  it('builds a cone polygon from the origin and every ray', () => {
    const cone = castCone({ origin: { x: 0, y: 0 }, angle: 0, halfAngle: degToRad(27.5), length: 260, rays: 10, isBlocked: openSpace });
    expect(cone).toHaveLength(12);
    expect(cone[0]).toEqual({ x: 0, y: 0 });
  });

  it('detects points inside and outside the cone', () => {
    const cone = castCone({ origin: { x: 0, y: 0 }, angle: 0, halfAngle: degToRad(27.5), length: 260, rays: 20, isBlocked: openSpace });
    expect(pointInPolygon({ x: 150, y: 0 }, cone)).toBe(true);
    expect(pointInPolygon({ x: 150, y: 120 }, cone)).toBe(false);
    expect(pointInPolygon({ x: -50, y: 0 }, cone)).toBe(false);
    expect(pointInPolygon({ x: 300, y: 0 }, cone)).toBe(false);
  });

  it('does not light points behind a wall', () => {
    const cone = castCone({ origin: { x: 0, y: 0 }, angle: 0, halfAngle: degToRad(27.5), length: 260, rays: 20, isBlocked: wallAtX(100) });
    expect(pointInPolygon({ x: 80, y: 0 }, cone)).toBe(true);
    expect(pointInPolygon({ x: 200, y: 0 }, cone)).toBe(false);
  });

  it('wraps angle differences into [-PI, PI]', () => {
    expect(angleDifference(Math.PI * 1.9, 0)).toBeCloseTo(-Math.PI * 0.1);
    expect(angleDifference(0.2, 0.1)).toBeCloseTo(0.1);
  });

  it('checks points against lit rectangles', () => {
    const rects = [{ x: 0, y: 0, width: 64, height: 32 }];
    expect(pointInRects({ x: 10, y: 10 }, rects)).toBe(true);
    expect(pointInRects({ x: 100, y: 10 }, rects)).toBe(false);
  });
});

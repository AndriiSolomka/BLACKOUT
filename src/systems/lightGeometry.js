const TWO_PI = Math.PI * 2;
const WALL_BLEED = 8;

export const degToRad = (degrees) => (degrees * Math.PI) / 180;

export function angleDifference(a, b) {
  let diff = (a - b) % TWO_PI;
  if (diff > Math.PI) diff -= TWO_PI;
  if (diff < -Math.PI) diff += TWO_PI;
  return diff;
}

export function castRay({ origin, angle, length, isBlocked, step = 4 }) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  for (let distance = step; distance <= length; distance += step) {
    const x = origin.x + dx * distance;
    const y = origin.y + dy * distance;
    if (isBlocked(x, y)) {
      const reach = Math.min(length, distance + WALL_BLEED);
      return { x: origin.x + dx * reach, y: origin.y + dy * reach, distance: reach };
    }
  }
  return { x: origin.x + dx * length, y: origin.y + dy * length, distance: length };
}

export function castCone({ origin, angle, halfAngle, length, rays, isBlocked, step = 4 }) {
  const points = [{ x: origin.x, y: origin.y }];
  for (let i = 0; i <= rays; i++) {
    const rayAngle = angle - halfAngle + (2 * halfAngle * i) / rays;
    const hit = castRay({ origin, angle: rayAngle, length, isBlocked, step });
    points.push({ x: hit.x, y: hit.y });
  }
  return points;
}

export function pointInPolygon(point, polygon) {
  let isInside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    const crosses = a.y > point.y !== b.y > point.y && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;
    if (crosses) isInside = !isInside;
  }
  return isInside;
}

export function pointInRects(point, rects) {
  return rects.some((r) => point.x >= r.x && point.x <= r.x + r.width && point.y >= r.y && point.y <= r.y + r.height);
}

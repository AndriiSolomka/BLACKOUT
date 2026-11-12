export const RAT_PROWL = 'prowl';
export const RAT_FLEE = 'flee';

const WAYPOINT_REACHED = 6;

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function velocityTowards({ from, to, speed }) {
  const d = distance(from, to);
  if (d < 0.001) return { vx: 0, vy: 0 };
  return { vx: ((to.x - from.x) / d) * speed, vy: ((to.y - from.y) / d) * speed };
}

export class RatBrain {
  constructor({ route, patrolSpeed, chaseSpeed, fleeSpeed, detectRadius, fleeTime }) {
    this.route = route.length > 0 ? route : [{ x: 0, y: 0 }];
    this.patrolSpeed = patrolSpeed;
    this.chaseSpeed = chaseSpeed;
    this.fleeSpeed = fleeSpeed;
    this.detectRadius = detectRadius;
    this.fleeTime = fleeTime;
    this.state = RAT_PROWL;
    this.waypointIndex = this.route.length > 1 ? 1 : 0;
    this.fleeTimer = 0;
    this.isChasing = false;
  }

  scare() {
    this.state = RAT_FLEE;
    this.fleeTimer = this.fleeTime;
  }

  update({ deltaSeconds, position, playerPosition, isLit, canChase = true }) {
    if (isLit) this.scare();
    if (this.state === RAT_FLEE) {
      this.fleeTimer -= deltaSeconds;
      if (this.fleeTimer <= 0) this.state = RAT_PROWL;
    }

    if (this.state === RAT_FLEE) {
      this.isChasing = false;
      const away = { x: position.x * 2 - playerPosition.x, y: position.y * 2 - playerPosition.y };
      return velocityTowards({ from: position, to: away, speed: this.fleeSpeed });
    }

    this.isChasing = canChase && distance(position, playerPosition) <= this.detectRadius;
    if (this.isChasing) return velocityTowards({ from: position, to: playerPosition, speed: this.chaseSpeed });

    const target = this.route[this.waypointIndex];
    if (distance(position, target) < WAYPOINT_REACHED) {
      this.waypointIndex = (this.waypointIndex + 1) % this.route.length;
    }
    return velocityTowards({ from: position, to: this.route[this.waypointIndex], speed: this.patrolSpeed });
  }
}

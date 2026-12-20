import { advance, clamp, distance2, limit, resize, rotate } from './geometry.mjs';

export const DASH_DISTANCE = 7.3, DASH_DURATION = 0.18, SPEED = 10.8, PADDING = 1.05;

export function makePilot() {
  return {
    at: { x: 0, y: 0 }, velocity: { x: 0, y: 0 }, heading: { x: 1, y: 0 },
    hp: 4, dash: 0, recharge: 0, guard: 0, reload: 0, cells: 0, surge: 0,
    trail: { start: { x: 0, y: 0 }, span: { x: 0, y: 0 }, left: 0 },
  };
}

function autoFire({ pilot, drones, rounds }, direction, dt) {
  let target, nearest = Infinity;
  for (const drone of drones) {
    if (drone.warn > 0) continue;
    const d = distance2(pilot.at, drone.at);
    if (d < nearest) {
      nearest = d;
      target = drone;
    }
  }
  const x = target ? target.at.x - pilot.at.x : direction.x;
  const y = target ? target.at.y - pilot.at.y : direction.y;
  const h = pilot.heading;
  if (x * x + y * y > 0.001) {
    const turn = Math.atan2(h.x * y - h.y * x, h.x * x + h.y * y);
    rotate(h, clamp(turn, -21 * dt, 21 * dt));
  }
  pilot.reload -= dt;
  if (!target || pilot.reload > 0 || pilot.dash > 0) return;
  if (h.x * x + h.y * y < 0.93 * Math.sqrt(nearest)) return;
  const fan = pilot.surge > 0 ? 1 : 0;
  for (let i = -fan; i <= fan; i++) {
    const velocity = rotate({ ...h }, i * 0.19);
    velocity.x *= 33;
    velocity.y *= 33;
    rounds.push({ at: { ...pilot.at }, velocity, bad: false });
  }
  pilot.reload = fan ? 0.127 : 0.197;
}

export function fly(game, direction, boost, dt) {
  const { pilot } = game;
  const { at, velocity, trail } = pilot;
  pilot.surge = Math.max(0, pilot.surge - dt);
  pilot.recharge = Math.max(0, pilot.recharge - dt);
  pilot.guard -= dt;
  trail.left -= dt;
  autoFire(game, direction, dt);
  if (boost && pilot.recharge === 0) {
    const aim = direction.x || direction.y ? direction : pilot.heading;
    velocity.x = aim.x;
    velocity.y = aim.y;
    resize(velocity, DASH_DISTANCE / DASH_DURATION);
    pilot.dash = DASH_DURATION;
    pilot.guard = Math.max(pilot.guard, DASH_DURATION + 0.12);
    pilot.recharge = 1.7;
    trail.start = { ...at };
    trail.left = 1.5;
  }
  if (pilot.dash > 0) {
    advance(at, velocity, Math.min(dt, pilot.dash));
    limit(at, PADDING);
    trail.span.x = at.x - trail.start.x;
    trail.span.y = at.y - trail.start.y;
    pilot.dash -= dt;
    if (pilot.dash <= 0) resize(velocity, SPEED);
  } else {
    const response = 1 - Math.exp(-19 * dt);
    velocity.x += (direction.x * SPEED - velocity.x) * response;
    velocity.y += (direction.y * SPEED - velocity.y) * response;
    advance(at, velocity, dt);
    limit(at, PADDING);
  }
}

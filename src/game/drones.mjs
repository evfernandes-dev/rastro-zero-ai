import { destroy } from './combat.mjs';
import { advance, clamp, intersectsTrail, limit, resize, rotate } from './geometry.mjs';

function aimCannon(game, drone, path, distance, dt) {
  // Cannons lock their aim and stop moving just before firing.
  if (drone.nextFire > 0.78) {
    drone.yaw = Math.atan2(path.y, path.x);
    const speed = clamp((distance - 7) / 2, -1, 1);
    path.x *= speed;
    path.y *= speed;
  } else {
    path.x = path.y = 0;
  }
  drone.nextFire -= dt;
  if (drone.nextFire > 0) return;
  const fan = game.wave >= 5 ? 1 : 0;
  for (let i = -fan; i <= fan; i++) {
    const angle = drone.yaw + 0.24 * i;
    const velocity = { x: Math.cos(angle) * 6.9, y: Math.sin(angle) * 6.9 };
    game.rounds.push({ at: { ...drone.at }, velocity, bad: true });
  }
  drone.nextFire = 2.35;
}

function separate(drones, i, offset) {
  const d = drones[i];
  for (let j = i + 1; j < drones.length; j++) {
    const other = drones[j];
    if (other.warn > 0) continue;
    offset.x = d.at.x - other.at.x;
    offset.y = d.at.y - other.at.y;
    const distance = Math.sqrt(offset.x ** 2 + offset.y ** 2);
    const gap = d.spec.size + other.spec.size + 0.13;
    if (distance >= gap) continue;
    if (!distance) offset.x = 1;
    resize(offset, (gap - distance) / 2);
    advance(d.at, offset, 1);
    advance(other.at, offset, -1);
    limit(other.at, other.spec.size);
  }
  limit(d.at, d.spec.size);
}

export function seek(game, dt) {
  const { drones, pilot } = game;
  const { trail } = pilot;
  const pace = 1 + Math.min(1.15, (game.wave - 1) * 0.081);
  const path = { x: 0, y: 0 };
  for (let i = drones.length - 1; i >= 0; i--) {
    const d = drones[i];
    d.warn -= dt;
    if (d.warn > 0) continue;
    path.x = pilot.at.x - d.at.x;
    path.y = pilot.at.y - d.at.y;
    const distance = Math.sqrt(path.x ** 2 + path.y ** 2);
    resize(path, 1);
    if (d.type === 2) aimCannon(game, d, path, distance, dt);
    else if (d.type === 1) rotate(path, d.spin * Math.sin(game.time * 3.1 + d.phase) * 0.93);
    advance(d.at, path, dt * pace * d.spec.speed);
    separate(drones, i, path);
    if (trail.left > 0 && intersectsTrail(d.at, d.spec.size, trail.start, trail.span)) {
      destroy(game, i, true);
    }
  }
}

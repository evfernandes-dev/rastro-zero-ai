import { advance, contains, distance2, intersectsTrail, limit, resize } from './geometry.mjs';

export function destroy(game, index, cut) {
  const [drone] = game.drones.splice(index, 1);
  game.score += drone.spec.value * (cut ? 2 : 1);
  game.pickups.push({ at: { ...drone.at }, life: 8 });
}

function hurt({ pilot, drones }) {
  pilot.hp--;
  pilot.guard = 1.65;
  if (!pilot.hp) return;
  for (const d of drones) {
    if (d.warn > 0 || distance2(d.at, pilot.at) >= 16) continue;
    const push = { x: d.at.x - pilot.at.x, y: d.at.y - pilot.at.y };
    advance(d.at, resize(push, 4), 1);
    limit(d.at, d.spec.size);
  }
}

export function resolveHits(game, dt) {
  const { rounds, drones, pilot } = game;
  const { trail } = pilot;
  let hit = false;
  for (let i = rounds.length - 1; i >= 0; i--) {
    const shot = rounds[i];
    advance(shot.at, shot.velocity, dt);
    if (!contains(shot.at)) {
      rounds.splice(i, 1);
    } else if (shot.bad) {
      if (trail.left > 0 && intersectsTrail(shot.at, 0.3, trail.start, trail.span)) {
        rounds.splice(i, 1);
      } else if (distance2(shot.at, pilot.at) < 0.78 ** 2) {
        hit = true;
        rounds.splice(i, 1);
      }
    } else {
      for (let j = drones.length - 1; j >= 0; j--) {
        const d = drones[j];
        if (d.warn > 0 || distance2(shot.at, d.at) > (d.spec.size + 0.2) ** 2) continue;
        rounds.splice(i, 1);
        if (--d.hp === 0) destroy(game, j, false);
        break;
      }
    }
  }
  if (pilot.guard > 0) return;
  if (hit || drones.some(d => d.warn <= 0 && distance2(d.at, pilot.at) < (d.spec.size + 0.54) ** 2)) {
    hurt(game);
  }
}

export function gather(game, dt) {
  const { pickups, pilot } = game;
  for (let i = pickups.length - 1; i >= 0; i--) {
    const item = pickups[i], p = item.at;
    const distance = Math.sqrt(distance2(p, pilot.at));
    if (distance < 4 || (!game.clock.packs && !game.drones.length)) {
      const pull = Math.min(1, 19 * dt / (distance || 1));
      p.x += (pilot.at.x - p.x) * pull;
      p.y += (pilot.at.y - p.y) * pull;
    }
    if (distance < 0.92) {
      game.score += 25;
      if (!pilot.surge && ++pilot.cells === 6) {
        pilot.surge = 7;
        pilot.cells = 0;
      }
      pickups.splice(i, 1);
    } else if ((item.life -= dt) <= 0) pickups.splice(i, 1);
  }
}

import { legalMoves } from './actions.mjs';
import { DECISIONS_PER_SECOND } from '../game/arena.mjs';
import { DASH_DISTANCE, DASH_DURATION, PADDING, SPEED } from '../game/flight.mjs';
import { H, W, distance2, intersectsTrail, limit } from '../game/geometry.mjs';

export const SIGNALS = Object.freeze(['drones', 'shots', 'cells', 'edge', 'cuts', 'dash', 'heading']);

// Estimate a move from the current scene without simulating future ticks.
export function features({ pilot, drones, rounds, pickups }, move) {
  const start = pilot.at;
  const reach = move.dash ? DASH_DISTANCE : SPEED / DECISIONS_PER_SECOND;
  const end = limit({ x: start.x + move.dx * reach, y: start.y + move.dy * reach }, PADDING);
  const span = { x: end.x - start.x, y: end.y - start.y };
  let danger = 0, shots = 0, cells = 0, cuts = 0;
  for (const d of drones) {
    if (d.warn > 0.2) continue;
    if (move.dash && d.warn <= 0 && intersectsTrail(d.at, d.spec.size, start, span)) {
      cuts += d.spec.value / 100;
      continue;
    }
    danger += 4 / (4 + distance2(end, d.at));
  }
  for (const shot of rounds) {
    if (!shot.bad) continue;
    const x = end.x - shot.at.x - shot.velocity.x * DASH_DURATION;
    const y = end.y - shot.at.y - shot.velocity.y * DASH_DURATION;
    shots += 2 / (2 + x * x + y * y);
  }
  for (const item of pickups) cells += 4 / (4 + distance2(end, item.at));
  const edge = Math.max(Math.abs(end.x) / W, Math.abs(end.y) / H);
  const heading = (move.dx * pilot.velocity.x + move.dy * pilot.velocity.y) / SPEED;
  return { drones: danger, shots, cells, edge, cuts, dash: Number(move.dash), heading };
}

export function choose(scene, w) {
  let best = -Infinity, action;
  for (const move of legalMoves(scene.pilot)) {
    const f = features(scene, move);
    const value = w.drones * f.drones + w.shots * f.shots + w.cells * f.cells
      + w.edge * f.edge + w.cuts * f.cuts + w.dash * f.dash + w.heading * f.heading;
    if (value > best) {
      best = value;
      action = move;
    }
  }
  return action;
}

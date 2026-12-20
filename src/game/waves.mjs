import { BEVEL, H, W, distance2, limit, rotate } from './geometry.mjs';

const types = [
  { hp: 2, speed: 2.65, size: 0.59, value: 100 },
  { hp: 2, speed: 4.6, size: 0.56, value: 150 },
  { hp: 5, speed: 2.3, size: 0.91, value: 300 },
].map(Object.freeze);

// Match the game's Mulberry32 sequence. Only spawning consumes this stream.
export function waveClock(seed) {
  let state = seed;
  function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return { random, gate: 0, packs: 0, delay: 0.18 };
}

function spawnPoint(angle, count, player) {
  const at = { x: Math.cos(angle) * W, y: Math.sin(angle) * H };
  const scale = Math.min((W - 1.25) / Math.abs(at.x), (H - 1.25) / Math.abs(at.y),
    (W + H - BEVEL - 1.8) / (Math.abs(at.x) + Math.abs(at.y)));
  at.x *= scale;
  at.y *= scale;
  if (distance2(at, player) < 6.5 ** 2) rotate(at, Math.PI / count * 2.6);
  limit(at, 1.15);
  if (distance2(at, player) < 6.5 ** 2) {
    at.x *= -1;
    at.y *= -1;
  }
  return at;
}

export function spawn(game, dt) {
  const clock = game.clock;
  if (!clock.packs && game.drones.length) return;
  clock.delay -= dt;
  if (clock.delay > 0) return;
  if (!clock.packs) {
    game.wave++;
    clock.packs = Math.min(6, 3 + Math.floor(game.wave / 3));
    clock.gate = clock.random() * (2 * Math.PI);
  }
  const count = Math.min(8, 4 + Math.floor(game.wave / 2));
  clock.gate += 1.16;
  for (let i = 0; i < count; i++) {
    const pair = game.wave > 1 && clock.packs % 2 === 0 ? (i % 2 ? -0.28 : 0.28) : 0;
    const angle = clock.gate + 2 * Math.PI * (i + pair) / count + (clock.random() - 0.5) * 0.22;
    const at = spawnPoint(angle, count, game.pilot.at);
    const type = game.wave >= 3 && i === 0 ? 2 : game.wave >= 2 && i % 3 === 1 ? 1 : 0;
    const spec = types[type];
    game.drones.push({
      at, spec, type, hp: spec.hp, yaw: angle, phase: angle, warn: 0.78 + i * 0.065,
      spin: clock.random() < 0.5 ? -1 : 1, nextFire: 1.8 + clock.random(),
    });
  }
  clock.packs--;
  clock.delay = clock.packs ? Math.max(1.5, 2.76 - game.wave * 0.105) : 1.4;
}

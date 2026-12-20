import { gather, resolveHits } from './combat.mjs';
import { seek } from './drones.mjs';
import { fly, makePilot } from './flight.mjs';
import { resize } from './geometry.mjs';
import { spawn, waveClock } from './waves.mjs';

export const STEP = 1 / 120;
export const DECISIONS_PER_SECOND = 10;
const TICKS = 120 / DECISIONS_PER_SECOND;

export function createArena() {
  let game, observation;

  function reset(seed) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
      throw new RangeError('The game seed must be an unsigned 32-bit integer.');
    }
    // Agents see the current scene, never the spawn clock or the random stream.
    observation = { pilot: makePilot(), drones: [], rounds: [], pickups: [] };
    game = { ...observation, clock: waveClock(seed), score: 0, wave: 0, time: 0 };
    return observation;
  }

  function step({ x, y, dash }) {
    if (!Number.isInteger(x) || !Number.isInteger(y) || Math.abs(x) > 1 || Math.abs(y) > 1 ||
        typeof dash !== 'boolean' || (dash && !x && !y)) {
      throw new RangeError('Expected a keyboard direction and an optional moving dash.');
    }
    const direction = resize({ x, y }, 1);
    for (let i = 0; i < TICKS && game.pilot.hp; i++) {
      game.time += STEP;
      spawn(game, STEP);
      // Hold the direction for 100 ms, but press the dash button only once.
      fly(game, direction, dash && i === 0, STEP);
      seek(game, STEP);
      resolveHits(game, STEP);
      if (game.pilot.hp) gather(game, STEP);
    }
    return observation;
  }

  return {
    reset, step,
    get score() { return game.score; },
    get wave() { return game.wave; },
    get time() { return game.time; },
    get alive() { return game.pilot.hp > 0; },
  };
}

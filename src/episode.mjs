import { choose } from './agents/policy.mjs';
import { createArena, DECISIONS_PER_SECOND } from './game/arena.mjs';

export function play(weights, seed, seconds) {
  if (!Number.isSafeInteger(seconds) || seconds <= 0) throw new RangeError('Invalid time limit.');
  const arena = createArena();
  let scene = arena.reset(seed);
  for (let i = 0; i < seconds * DECISIONS_PER_SECOND && arena.alive; i++) {
    scene = arena.step(choose(scene, weights));
  }
  return {
    score: arena.score, wave: arena.wave,
    seconds: Number(arena.time.toFixed(3)), capped: arena.alive,
  };
}

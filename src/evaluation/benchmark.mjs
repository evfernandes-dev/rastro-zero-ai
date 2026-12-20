import { manual } from '../agents/manual.mjs';
import { play } from '../episode.mjs';
import { validateModel } from '../model.mjs';
import { untrained } from '../training/sampler.mjs';

export function benchmark(model, episode = play) {
  const { protocol: p, weights } = validateModel(model);
  const initial = Object.freeze(untrained(p.samplerSeed));
  const trained = Object.freeze({ ...weights });
  return Array.from({ length: p.testGames }, (_, i) => {
    const seed = p.testStart + i;
    return {
      seed,
      initial: episode(initial, seed, p.seconds),
      manual: episode(manual, seed, p.seconds),
      trained: episode(trained, seed, p.seconds),
    };
  });
}

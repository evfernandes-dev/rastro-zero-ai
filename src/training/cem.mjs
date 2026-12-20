import { SIGNALS } from '../agents/policy.mjs';
import { play } from '../episode.mjs';
import { checkProtocol, protocol, trainingSeeds } from '../protocol.mjs';
import { createSampler, vector } from './sampler.mjs';

const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
const gameScore = (weights, seed, seconds) => play(weights, seed, seconds).score;

// Fit the next sampling distribution to the top policies. Smoothing and a
// minimum spread leave room to explore after a lucky generation.
function refit(elite, center, spread) {
  for (const key of SIGNALS) {
    const values = elite.map(candidate => candidate.weights[key]);
    const mu = mean(values);
    const std = Math.sqrt(mean(values.map(x => (x - mu) ** 2)));
    center[key] = 0.2 * center[key] + 0.8 * mu;
    spread[key] = Math.max(0.04, 0.3 * spread[key] + 0.7 * std);
  }
}

export function train(p = protocol, { score = gameScore, onGeneration } = {}) {
  checkProtocol(p);
  const sample = createSampler(p.samplerSeed);
  const center = vector(() => 0), spread = vector(() => 1);
  const history = [];
  for (let g = 0; g < p.generations; g++) {
    const seeds = trainingSeeds(p, g);
    const candidates = Array.from({ length: p.population }, () => {
      const weights = sample(center, spread);
      const reward = mean(seeds.map(seed => score(weights, seed, p.seconds)));
      if (!Number.isFinite(reward)) throw new Error(`Invalid reward in generation ${g + 1}.`);
      return { weights, reward };
    });
    candidates.sort((a, b) => b.reward - a.reward);
    const elite = candidates.slice(0, p.keep);
    refit(elite, center, spread);
    const entry = {
      generation: g + 1,
      average: Math.round(mean(candidates.map(c => c.reward))),
      top: Math.round(mean(elite.map(c => c.reward))),
    };
    history.push(entry);
    onGeneration?.(entry);
  }
  return { weights: center, history };
}

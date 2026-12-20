import assert from 'node:assert/strict';
import test from 'node:test';
import { protocol } from '../src/protocol.mjs';
import { train } from '../src/training/cem.mjs';
import { untrained } from '../src/training/sampler.mjs';

test('the optimizer moves toward a known optimum without game heuristics', () => {
  const { weights } = train(protocol, { score: w => -((w.cuts - 1.5) ** 2) });
  assert.ok(Math.abs(weights.cuts - 1.5) < 0.05);
});

test('each candidate sees the same seeds as its peers and no holdout seeds', () => {
  const p = { ...protocol, population: 3, keep: 1, games: 2, generations: 2 };
  const calls = [];
  train(p, { score(weights, seed) {
    calls.push({ weights, seed });
    return seed;
  } });
  assert.deepEqual(calls[0].weights, untrained(p.samplerSeed));
  assert.deepEqual(calls.map(c => c.seed), [1, 2, 1, 2, 1, 2, 3, 4, 3, 4, 3, 4]);
});

test('a short real training run is repeatable and uses the sampler seed', () => {
  const p = { ...protocol, population: 4, keep: 2, games: 2, generations: 2, seconds: 10 };
  const a = train(p);
  assert.deepEqual(train(p), a);
  assert.notDeepEqual(train({ ...p, samplerSeed: 27 }).weights, a.weights);
});

test('a failed episode stops the run instead of corrupting the weights', () => {
  assert.throws(() => train(protocol, { score: () => NaN }), /Invalid reward/);
});

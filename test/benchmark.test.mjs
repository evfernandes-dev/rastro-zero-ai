import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { benchmark } from '../src/evaluation/benchmark.mjs';
import { summarize } from '../src/evaluation/stats.mjs';

const game = (score, capped = true) => ({ score, capped, wave: 1, seconds: capped ? 240 : 10 });
const row = (seed, manual, trained) => ({ seed, initial: game(0), manual, trained });

test('each frozen policy faces the exact same unseen scenarios', () => {
  const model = JSON.parse(readFileSync(new URL('../results/v1/model.json', import.meta.url)));
  const seen = new Map();
  benchmark(model, (weights, seed, seconds) => {
    assert.ok(Object.isFrozen(weights));
    if (!seen.has(weights)) seen.set(weights, []);
    seen.get(weights).push([seed, seconds]);
    return game(0);
  });
  assert.equal(seen.size, 3);
  for (const seeds of seen.values()) {
    assert.deepEqual(seeds, Array.from({ length: 100 }, (_, i) => [20001 + i, 240]));
  }
});

test('a high score does not imply surviving the time limit', () => {
  const rows = [
    row(1, game(100), game(175, false)),
    row(2, game(50), game(50)),
    row(3, game(150), game(105)),
  ];
  const { pilots, trainedVsManual: result } = summarize(rows);
  assert.equal(pilots.trained.reachedLimit, 2);
  assert.equal(pilots.trained.medianScore, 105);
  assert.deepEqual([result.wins, result.ties, result.losses], [1, 1, 1]);
  assert.equal(result.meanDelta, 10);
  assert.equal(result.percentChange, 10);
  assert.throws(() => summarize([...rows, rows[0]]), /unique/);
});

test('a constant paired advantage has zero spread, even for very different scores', () => {
  const rows = [10, 2000, 80000].map((n, i) => row(i, game(n), game(n + 25)));
  assert.deepEqual(summarize(rows).trainedVsManual.pairedBootstrap95, [25, 25]);
  assert.equal(summarize([row(1, game(0), game(10))]).trainedVsManual.percentChange, null);
});

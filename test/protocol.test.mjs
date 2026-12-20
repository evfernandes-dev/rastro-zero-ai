import assert from 'node:assert/strict';
import test from 'node:test';
import { checkProtocol, protocol, trainingSeeds } from '../src/protocol.mjs';

test('each generation gets new scenarios and none appear in the holdout', () => {
  checkProtocol(protocol);
  const seeds = Array.from({ length: protocol.generations }, (_, i) => trainingSeeds(protocol, i)).flat();
  assert.equal(new Set(seeds).size, 100);
  assert.ok(Math.max(...seeds) < protocol.testStart);
  assert.equal(seeds.length * protocol.population, 2400);
});

test('reject even one overlapping seed or a 32-bit wraparound', () => {
  assert.throws(() => checkProtocol({ ...protocol, testStart: 100 }), /Test seeds/);
  assert.throws(() => checkProtocol({ ...protocol, testStart: 2 ** 32 - 1 }), /wrap/);
  assert.throws(() => checkProtocol({ ...protocol, games: 0 }), /games/);
});

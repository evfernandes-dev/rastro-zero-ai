import assert from 'node:assert/strict';
import test from 'node:test';
import { manual } from '../src/agents/manual.mjs';
import { play } from '../src/episode.mjs';

test('a time limit is not counted as a death', () => {
  const opening = play(manual, 511, 1);
  assert.equal(opening.seconds, 1);
  assert.equal(opening.capped, true);
  assert.throws(() => play(manual, 511, 0), RangeError);
});

test('the reference pilot still reproduces an early loss after a new game', () => {
  const loss = play(manual, 513, 240);
  assert.deepEqual(loss, { score: 83300, wave: 14, seconds: 173.008, capped: false });
  assert.equal(play(manual, 511, 240).score, 130225);
  assert.deepEqual(play(manual, 513, 240), loss);
});

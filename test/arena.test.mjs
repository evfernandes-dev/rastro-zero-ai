import assert from 'node:assert/strict';
import test from 'node:test';
import { createArena } from '../src/game/arena.mjs';

const idle = { x: 0, y: 0, dash: false };
const dash = { x: 1, y: 0, dash: true };

test('the simulator matches three recorded browser games through death', () => {
  const arena = createArena();
  // Seed, steering pattern, final score, wave and number of 100 ms decisions.
  for (const [seed, pattern, score, wave, length] of [
    [10321, 'vertical', 13675, 5, 573],
    [10000, 'horizontal', 10350, 4, 441],
    [7142, 'zigzag', 5575, 3, 260],
  ]) {
    arena.reset(seed);
    for (let i = 0; i < length; i++) {
      assert.ok(arena.alive);
      arena.step({
        x: pattern === 'vertical' ? 0 : Math.sign(i % 48 - 24),
        y: pattern === 'horizontal' ? 0 : Math.sign((i + 12) % 34 - 17),
        dash: pattern !== 'vertical' && i % 25 === 0,
      });
    }
    assert.deepEqual([arena.alive, arena.score, arena.wave], [false, score, wave]);
    const end = arena.time;
    arena.step(idle);
    assert.equal(arena.time, end);
  }
});

test('a reset clears the trail and starts a fresh random stream', () => {
  const arena = createArena();
  function opening(seed) {
    const scene = arena.reset(seed);
    assert.equal(scene.pilot.trail.left, 0);
    assert.equal(arena.score, 0);
    arena.step(idle);
    return arena.step(dash).drones.map(d => d.at);
  }
  const first = opening(9);
  assert.notDeepEqual(opening(10), first);
  assert.deepEqual(opening(9), first);
});

test('an invalid input cannot corrupt the next tick', () => {
  const arena = createArena();
  assert.throws(() => arena.reset(2 ** 32), RangeError);
  arena.reset(1);
  assert.throws(() => arena.step({ ...idle, x: NaN }), RangeError);
  assert.equal(arena.time, 0);
});

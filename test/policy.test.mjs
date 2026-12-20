import assert from 'node:assert/strict';
import test from 'node:test';
import { manual } from '../src/agents/manual.mjs';
import { choose } from '../src/agents/policy.mjs';
import { createArena } from '../src/game/arena.mjs';

test('the fixed pilot waits for an active target and then cuts through it', () => {
  const scene = createArena().reset(1);
  const drone = { at: { x: 4, y: 0 }, spec: { value: 100, size: 0.59 }, warn: 0.8 };
  scene.drones.push(drone);
  assert.equal(choose(scene, manual).dash, false);
  drone.warn = 0;
  const snapshot = structuredClone(scene);
  const move = choose(scene, manual);
  assert.deepEqual([move.x, move.y, move.dash], [1, 0, true]);
  assert.deepEqual(scene, snapshot);
});

test('the pilot treats incoming and friendly shots differently', () => {
  const scene = createArena().reset(1);
  const shot = { at: { x: 2, y: 0 }, velocity: { x: -6.9, y: 0 }, bad: false };
  scene.rounds.push(shot);
  assert.equal(choose(scene, manual).x, 0);
  shot.bad = true;
  assert.equal(choose(scene, manual).x, -1);
});

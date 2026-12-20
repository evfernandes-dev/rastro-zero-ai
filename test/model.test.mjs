import assert from 'node:assert/strict';
import test from 'node:test';
import { manual } from '../src/agents/manual.mjs';
import { checkpoint, validateModel } from '../src/model.mjs';
import { protocol } from '../src/protocol.mjs';

const p = { ...protocol, generations: 1 };
const model = checkpoint(p, { weights: manual, history: [{ generation: 1, average: 10, top: 12 }] });

test('model round trips include the exact experiment settings', () => {
  const loaded = validateModel(JSON.parse(JSON.stringify(model)));
  assert.deepEqual(loaded.protocol, p);
  assert.deepEqual(loaded.weights, manual);
  assert.equal(loaded.episodes, 120);
});

test('incompatible or incomplete checkpoints fail before evaluation', () => {
  assert.throws(() => validateModel({ ...model, format: 'v0' }), /format/);
  assert.throws(() => validateModel({ ...model, weights: { ...manual, cuts: null } }), /weights/);
  assert.throws(() => validateModel({ ...model, history: [] }), /history/);
  assert.throws(() => validateModel({ ...model, protocol: { ...p, testStart: 1 } }), /Test seeds/);
});

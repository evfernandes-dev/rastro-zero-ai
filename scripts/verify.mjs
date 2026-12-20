import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trainingCurve } from '../src/evaluation/curve.mjs';
import { report } from '../src/evaluation/report.mjs';
import { protocol } from '../src/protocol.mjs';

const read = name => readFileSync(new URL(`../results/v1/${name}`, import.meta.url), 'utf8')
  .replaceAll('\r\n', '\n');
const model = JSON.parse(read('model.json'));
assert.deepEqual(model.protocol, protocol, 'The reference model uses a different protocol.');
const { summary, csv } = report(model);
const expected = read('episodes.csv').trimEnd().split('\n');
const actual = csv.trimEnd().split('\n');
assert.equal(actual.length, expected.length);
for (const [index, line] of actual.entries()) {
  assert.equal(line, expected[index], `Mismatch in episodes.csv, line ${index + 1}`);
}
assert.deepEqual(summary, JSON.parse(read('summary.json')));
assert.equal(trainingCurve(model), read('training.svg'));
console.log(`Verified all three pilots on ${summary.seeds} seeds, the summary and the training chart.`);

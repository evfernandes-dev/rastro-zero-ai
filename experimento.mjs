import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { checkpoint } from './src/model.mjs';
import { protocol } from './src/protocol.mjs';
import { train } from './src/training/cem.mjs';

const runs = new URL('./runs/', import.meta.url);
const localModel = new URL('model.json', runs);

function runTraining(args) {
  const { values } = parseArgs({ args, options: { seed: { type: 'string' } } });
  const p = { ...protocol };
  if (values.seed !== undefined) {
    if (!/^\d+$/.test(values.seed)) throw new Error('Expected --seed followed by an integer.');
    p.samplerSeed = Number(values.seed);
  }
  const result = train(p, {
    onGeneration({ generation, average, top }) {
      console.log(`${generation}/${p.generations} | mean ${average} | top ${p.keep} mean ${top}`);
    },
  });
  const model = checkpoint(p, result);
  mkdirSync(runs, { recursive: true });
  writeFileSync(localModel, JSON.stringify(model, null, 2) + '\n');
  console.log(`${model.episodes} games. Saved ${localModel.pathname}`);
}

const [command, ...args] = process.argv.slice(2);
try {
  if (command === 'train' || command === 'treinar') runTraining(args);
  else throw new Error('Usage: node experimento.mjs train [--seed N]');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { trainingCurve } from './src/evaluation/curve.mjs';
import { report } from './src/evaluation/report.mjs';
import { checkpoint } from './src/model.mjs';
import { protocol } from './src/protocol.mjs';
import { train } from './src/training/cem.mjs';

const runs = new URL('./runs/', import.meta.url);
const localModel = new URL('model.json', runs);
const reference = new URL('./results/v1/model.json', import.meta.url);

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
  writeFileSync(new URL('training.svg', runs), trainingCurve(model));
  console.log(`${model.episodes} games. Saved ${localModel.pathname}`);
}

function runEvaluation(args) {
  const { values } = parseArgs({ args, options: { reference: { type: 'boolean' } } });
  const path = values.reference || !existsSync(localModel) ? reference : localModel;
  console.log(`Evaluating ${path.pathname}`);
  const { summary, csv } = report(JSON.parse(readFileSync(path, 'utf8')));
  mkdirSync(runs, { recursive: true });
  writeFileSync(new URL('episodes.csv', runs), csv);
  writeFileSync(new URL('summary.json', runs), JSON.stringify(summary, null, 2) + '\n');
  console.table(summary.pilots);
  const gap = summary.trainedVsManual;
  console.log(`Trained vs manual: ${gap.wins} wins, ${gap.ties} ties, ${gap.losses} losses.`);
  console.log(`Mean score difference: ${gap.meanDelta} points. Paired 95% CI: [${gap.pairedBootstrap95.join(', ')}].`);
}

const [command, ...args] = process.argv.slice(2);
try {
  if (command === 'train' || command === 'treinar') runTraining(args);
  else if (command === 'evaluate' || command === 'avaliar') runEvaluation(args);
  else throw new Error('Usage: node experimento.mjs train [--seed N] | evaluate [--reference]');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

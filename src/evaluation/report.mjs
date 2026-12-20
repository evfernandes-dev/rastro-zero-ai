import { benchmark } from './benchmark.mjs';
import { summarize } from './stats.mjs';

function toCSV(rows) {
  const names = ['initial', 'manual', 'trained'];
  const fields = ['score', 'wave', 'seconds', 'capped'];
  const header = ['seed', ...names.flatMap(n => fields.map(f => `${n}_${f}`)), 'trained_minus_manual'];
  const lines = rows.map(row => [
    row.seed,
    ...names.flatMap(name => fields.map(key => row[name][key])),
    row.trained.score - row.manual.score,
  ].join(','));
  return [header.join(','), ...lines, ''].join('\n');
}

export function report(model) {
  const rows = benchmark(model);
  return { summary: summarize(rows), csv: toCSV(rows) };
}

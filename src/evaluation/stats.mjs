import { uniform } from '../random.mjs';

const round = x => Number(x.toFixed(2));
const mean = values => values.reduce((sum, x) => sum + x, 0) / values.length;

function median(values) {
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// Resample whole seeds, not the two agents independently. This measures
// uncertainty across scenarios for one frozen checkpoint, not across trainings.
function pairedInterval(deltas) {
  const random = uniform(7651);
  const estimates = new Float64Array(10000);
  for (let i = 0; i < estimates.length; i++) {
    let sum = 0;
    for (let j = 0; j < deltas.length; j++) {
      sum += deltas[Math.floor(random() * deltas.length)];
    }
    estimates[i] = sum / deltas.length;
  }
  estimates.sort();
  return [round(estimates[250]), round(estimates[9749])];
}

function describe(games) {
  const scores = games.map(g => g.score);
  return {
    meanScore: round(mean(scores)),
    medianScore: median(scores),
    meanWave: round(mean(games.map(g => g.wave))),
    meanSeconds: round(mean(games.map(g => g.seconds))),
    reachedLimit: games.filter(g => g.capped).length,
  };
}

export function summarize(rows) {
  if (!rows.length || new Set(rows.map(row => row.seed)).size !== rows.length) {
    throw new Error('Expected one row per unique test seed.');
  }
  const pilots = Object.fromEntries(['initial', 'manual', 'trained'].map(name =>
    [name, describe(rows.map(row => row[name]))]));
  const deltas = rows.map(r => r.trained.score - r.manual.score);
  const base = mean(rows.map(row => row.manual.score));
  return {
    seeds: rows.length,
    pilots,
    trainedVsManual: {
      wins: deltas.filter(d => d > 0).length,
      ties: deltas.filter(d => d === 0).length,
      losses: deltas.filter(d => d < 0).length,
      meanDelta: round(mean(deltas)),
      percentChange: base ? round(100 * mean(deltas) / base) : null,
      pairedBootstrap95: pairedInterval(deltas),
    },
  };
}

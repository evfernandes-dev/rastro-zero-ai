export const protocol = Object.freeze({
  seconds: 240,
  samplerSeed: 4137,
  generations: 20,
  population: 24,
  games: 5,
  keep: 6,
  trainStart: 1,
  testStart: 20001,
  testGames: 100,
});

export function checkProtocol(p) {
  for (const key of Object.keys(protocol)) {
    const min = ['samplerSeed', 'trainStart', 'testStart'].includes(key) ? 0 : 1;
    if (!Number.isSafeInteger(p?.[key]) || p[key] < min) {
      throw new RangeError(`Invalid experiment setting: ${key}`);
    }
  }
  if (p.keep >= p.population) throw new RangeError('Keep fewer pilots than the population.');
  const trainEnd = p.trainStart + p.generations * p.games;
  if (p.testStart < trainEnd) throw new RangeError('Test seeds must follow all training seeds.');
  if (p.testStart + p.testGames > 2 ** 32 || p.samplerSeed >= 2 ** 32) {
    throw new RangeError('Seeds would wrap around.');
  }
}

export function trainingSeeds(p, generation) {
  if (!Number.isInteger(generation) || generation < 0 || generation >= p.generations) {
    throw new RangeError('Unknown generation.');
  }
  return Array.from({ length: p.games }, (_, i) => p.trainStart + generation * p.games + i);
}

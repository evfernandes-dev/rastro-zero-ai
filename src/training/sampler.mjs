import { SIGNALS } from '../agents/policy.mjs';
import { uniform } from '../random.mjs';

export const vector = value => Object.fromEntries(SIGNALS.map(key => [key, value(key)]));

export function createSampler(seed) {
  const random = uniform(seed);
  function normal() {
    return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  }
  return (center, spread) => vector(key => center[key] + spread[key] * normal());
}

// Pick candidate zero before seeing any scores, not the weakest candidate.
export function untrained(seed) {
  return createSampler(seed)(vector(() => 0), vector(() => 1));
}

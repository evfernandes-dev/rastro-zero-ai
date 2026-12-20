import { SIGNALS } from './agents/policy.mjs';
import { checkProtocol } from './protocol.mjs';

const FORMAT = 'rastro-zero/cem-v1';

export function checkpoint(protocol, { weights, history }) {
  const episodes = protocol.generations * protocol.population * protocol.games;
  return validateModel({ format: FORMAT, protocol, episodes, weights, history });
}

export function validateModel(model) {
  if (model?.format !== FORMAT) throw new Error('Unsupported model format.');
  const { protocol: p, episodes, weights, history } = model;
  checkProtocol(p);
  if (!SIGNALS.every(key => Number.isFinite(weights?.[key])) ||
      Object.keys(weights).length !== SIGNALS.length) {
    throw new Error('Expected exactly seven finite policy weights.');
  }
  if (episodes !== p.generations * p.population * p.games ||
      !Array.isArray(history) || history.length !== p.generations ||
      !history.every((row, i) => row?.generation === i + 1 &&
        Number.isFinite(row.average) && Number.isFinite(row.top))) {
    throw new Error('Training history does not match the protocol.');
  }
  return model;
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { legalMoves } from '../src/agents/actions.mjs';
import { createArena } from '../src/game/arena.mjs';

test('all 17 opening moves work and the dash disappears during cooldown', () => {
  const arena = createArena();
  const options = legalMoves(arena.reset(1).pilot);
  assert.equal(new Set(options.map(m => [m.x, m.y, m.dash].join(':'))).size, 17);
  for (const option of options) {
    arena.reset(1);
    const { pilot } = arena.step(option);
    assert.equal(legalMoves(pilot).length, option.dash ? 9 : 17);
    assert.equal(pilot.trail.left > 0, option.dash);
  }
});

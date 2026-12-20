import assert from 'node:assert/strict';
import test from 'node:test';
import { contains, intersectsTrail, limit } from '../src/game/geometry.mjs';

test('the corners are clipped even inside the bounding box', () => {
  assert.equal(contains({ x: 15, y: 8 }), false);
  const point = limit({ x: 15, y: 8 }, 1);
  assert.ok(contains(point));
  assert.ok(Math.abs(point.x - point.y - 7) < 1e-10);
});

test('a dash cuts along a segment, not an infinite line', () => {
  const start = { x: 1, y: 2 }, span = { x: 6, y: 0 };
  assert.ok(intersectsTrail({ x: 4, y: 2.4 }, 0.3, start, span));
  assert.ok(!intersectsTrail({ x: 8, y: 2 }, 0.3, start, span));
  assert.ok(!intersectsTrail({ x: 0, y: 2 }, 0.3, start, span));
});

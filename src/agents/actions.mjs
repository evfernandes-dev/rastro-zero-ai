import { STEP } from '../game/arena.mjs';

const moves = [{ x: 0, y: 0, dash: false, dx: 0, dy: 0 }];
for (const dash of [false, true]) {
  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      if (!x && !y) continue;
      const length = Math.hypot(x, y);
      moves.push({ x, y, dash, dx: x / length, dy: y / length });
    }
  }
}
const all = Object.freeze(moves.map(Object.freeze));
const walking = Object.freeze(all.filter(move => !move.dash));

export function legalMoves(pilot) {
  // The first tick reduces the cooldown before checking a dash press.
  return pilot.recharge > STEP ? walking : all;
}

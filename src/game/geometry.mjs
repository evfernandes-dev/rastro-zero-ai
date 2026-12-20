export const W = 16, H = 9.3, BEVEL = 3.6;
export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

export function rotate(v, angle) {
  const { x, y } = v, c = Math.cos(angle), s = Math.sin(angle);
  v.x = x * c - y * s;
  v.y = x * s + y * c;
  return v;
}

export function resize(v, length) {
  const scale = 1 / (Math.sqrt(v.x * v.x + v.y * v.y) || 1);
  v.x = v.x * scale * length;
  v.y = v.y * scale * length;
  return v;
}

export function advance(at, velocity, dt) {
  at.x += velocity.x * dt;
  at.y += velocity.y * dt;
}

export function contains({ x, y }) {
  return Math.abs(x) <= W && Math.abs(y) <= H && Math.abs(x) + Math.abs(y) <= W + H - BEVEL;
}

export function limit(p, padding) {
  p.x = clamp(p.x, padding - W, W - padding);
  p.y = clamp(p.y, padding - H, H - padding);
  // Push a point on a bevel back along its diagonal normal.
  const excess = Math.abs(p.x) + Math.abs(p.y) - (W + H - BEVEL - padding * Math.SQRT2);
  if (excess > 0) {
    p.x -= Math.sign(p.x) * excess / 2;
    p.y -= Math.sign(p.y) * excess / 2;
  }
  return p;
}

export function intersectsTrail(at, radius, start, span) {
  const x = at.x - start.x, y = at.y - start.y;
  const length2 = Math.max(0.001, span.x ** 2 + span.y ** 2);
  const t = clamp((x * span.x + y * span.y) / length2, 0, 1);
  return (x - span.x * t) ** 2 + (y - span.y * t) ** 2 < (radius + 0.21) ** 2;
}

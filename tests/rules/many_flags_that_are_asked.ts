// open:
// Where so many flags come to a place that they are no longer told one by one, they are still flags after a test, and so is what has all other bits.
const enum Mode { None = 0, A = 1 << 0, B = 1 << 1, C = 1 << 2, D = 1 << 3, E = 1 << 4 }
const enum Wide { None = 0, Some = 1 << 9, Few = 1 << 2 }
function step(n: number, m: Mode): number {
  if (n === 0) return m;
  if ((m & Mode.C) !== 0) return step(n - 1, m | Mode.D);
  if ((m & Mode.A) === 0) return step(n - 1, m | Mode.E);
  return step(n - 1, (m & ~Mode.B) | Mode.C);
}
let all = 0;
for (const m of [Mode.None, Mode.A, Mode.B, Mode.A | Mode.B, Mode.C, Mode.A | Mode.C, Mode.B | Mode.C, Mode.D, Mode.A | Mode.D, Mode.B | Mode.D, Mode.C | Mode.D, Mode.E]) all += step(4, m);
const only = (m: Mode, of: Mode): Mode => { if ((of & Mode.A) === 0) { const some: Mode = of; return m & some; } return m; };
for (const of of [~Mode.None, ~Mode.A, ~Mode.B, ~Mode.C, ~Mode.D, ~Mode.E, ~(Mode.A | Mode.B), ~(Mode.A | Mode.C), ~(Mode.A | Mode.D), ~(Mode.A | Mode.E), Mode.B, Mode.C, Mode.D, Mode.E, Mode.B | Mode.C, Mode.B | Mode.D]) all += only(Mode.B, of);
const w: Wide = Wide.Some, n = [1, 2, 3, 4, 5, 6].indexOf(all & 7), o: { m: Mode } = { m: Mode.None };
// (and where many come of which not all is known)
for (const m of [n & 1, n & 2, n & 3, n & 4, n & 5, ~(n & 1), ~(n & 2), ~(n & 3), ~(n & 4), ~(n & 5), ~(n & 6), n & 6, n & 7, n & 8, n & 9, ~(n & 8), ~(n & 9), n & 10, n & 12, ~(n & 12)]) o.m = m;
console.log(all, w, o.m);

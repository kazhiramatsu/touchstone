// open: 3:113, 3:134
function next(i: number): number { return i > 0 ? i - 2 : i; }
export function f(xs: readonly string[]): number { let i = 1, n = 0; i = next(i); while (i < xs.length) { const x = xs[i]; i++; n += x.length; } return n; }
try { f(["a", "b"]); } catch { /* */ }

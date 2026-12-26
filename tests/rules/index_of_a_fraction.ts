// open: 3:99
function half(i: number): number { return i / 2; }
export function f(xs: readonly string[]): number { let i = 0, n = 0; while (i < xs.length) { n += xs[i].length; i = half(i + 1); if (n > 9) break; } return n; }
try { f(["ab", "c"]); } catch { /* */ }

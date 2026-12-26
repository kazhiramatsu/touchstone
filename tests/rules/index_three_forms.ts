// open:
export function last(xs: readonly string[]): number { const n = xs.length; return n > 0 ? xs[n - 1].length : 0; }
export function back(xs: readonly string[]): number { let n = 0; for (let i = xs.length - 1; i >= 0; i--) n += xs[i].length; return n; }
export function same(a: readonly string[], b: readonly string[]): number { if (a.length !== b.length) return 0; let n = 0; for (let i = 0; i < a.length; i++) n += b[i].length; return n; }
last(["a"]); last([]); back(["a", "b"]); back([]); same(["a"], ["b"]); same(["a"], []);

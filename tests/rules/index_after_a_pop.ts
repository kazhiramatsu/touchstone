// open: 2:92, 3:105, 4:157
export function last(xs: string[]): number { const n = xs.length; xs.pop(); return n > 0 ? xs[n - 1].length : 0; }
export function back(xs: string[]): number { let n = 0; for (let i = xs.length - 1; i >= 0; i--) { n += xs[i].length; xs.length = 0; } return n; }
export function same(a: readonly string[], b: string[]): number { if (a.length !== b.length) return 0; let n = 0; for (let i = 0; i < a.length; i++) { n += b[i].length; b.pop(); } return n; }
for (const f of [(): number => last(["a"]), (): number => back(["a", "b"]), (): number => same(["a", "b"], ["b", "c"])]) try { f(); } catch { /* */ }

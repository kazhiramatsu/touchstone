class N { constructor(readonly kind: number, public init: N | undefined) {} }
const all = [new N(1, undefined), new N(2, undefined)], old = new Map<number, N>(), text = "abc"; old.set(1, all[0] as N);
function two(d: N): boolean { return d.kind === 2; }
function applied(f: (d: N) => boolean, d: N): boolean { return f(d); }
function helper(p: N): void { const m = all.slice().sort((a, b) => a.kind - b.kind); m.length; }
function use(n: N): N { return n; }
export function f(p: N): void { if (p.init === undefined) return; helper(p); use(p.init); }
const made = new N(3, undefined); f(made); made.init = new N(4, undefined); f(made); old.size; two(made); applied(two, made); text.length;

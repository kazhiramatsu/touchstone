// open: 7:50, 8:1, 8:14
class N { constructor(readonly kind: number, public init: N | undefined) {} }
const all = [new N(1, undefined), new N(2, undefined)], text = "abc";
function clear(): void { for (const n of all) n.init = undefined; }
function clears(d: N): boolean { d.init = undefined; return d.kind === 9; }
function applied(f: (d: N) => boolean, d: N): boolean { return f(d); }
function helper(p: N): void { const m = new Map([{ get 0(): number { clear(); return 1; }, 1: 2 } as unknown as [number, number]]); m.size; }
function use(n: N): N { return n; }
export function f(p: N): void { if (p.init === undefined) return; helper(p); use(p.init); }
const made = new N(3, undefined); all.push(made); f(made); made.init = new N(4, undefined); f(made); clears(made); applied(clears, made); text.length;

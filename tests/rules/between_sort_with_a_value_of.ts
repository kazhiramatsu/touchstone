// open: 7:58, 7:64, 8:1, 8:14
class N { constructor(readonly kind: number, public init: N | undefined) {} }
const all = [new N(1, undefined), new N(2, undefined)], text = "abc";
function clear(): void { for (const n of all) n.init = undefined; }
function clears(d: N): boolean { d.init = undefined; return d.kind === 9; }
function applied(f: (d: N) => boolean, d: N): boolean { return f(d); }
function helper(p: N): void { const m = all.slice().sort(() => ({ valueOf(): number { clear(); return 0; } }) as unknown as number); m.length; }
function use(n: N): N { return n; }
export function f(p: N): void { if (p.init === undefined) return; helper(p); use(p.init); }
const made = new N(3, undefined); all.push(made); f(made); made.init = new N(4, undefined); f(made); clears(made); applied(clears, made); text.length;

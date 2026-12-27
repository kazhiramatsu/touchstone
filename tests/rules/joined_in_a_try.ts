// open: 3:14, 3:37, 8:14
class N { constructor(readonly kind: number) {} }
function use(n: N): number { return n.kind; }
function may(b: boolean): N { if (b) throw new Error("x"); return new N(1); }
export function f(b: boolean): number {
  let one: N | undefined = undefined;
  try { one = may(b); } catch { /* as it was */ }
  return use(one as unknown as N);
}
try { f(false); f(true); } catch { }

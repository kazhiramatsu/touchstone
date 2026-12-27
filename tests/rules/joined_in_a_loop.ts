// open: 3:14, 3:37, 7:18
class N { constructor(readonly kind: number, readonly e: N | undefined) {} }
function use(n: N): number { return n.kind; }
export function f(all: N[]): number {
  let one: N | undefined = undefined, n = 0;
  for (const a of all) { if (one === undefined) one = a; n += use(one); one = a.e; if (n > 9) one = undefined; }
  return n + use(one as N);
}
try { f([new N(1, undefined), new N(20, new N(2, undefined))]); } catch { }

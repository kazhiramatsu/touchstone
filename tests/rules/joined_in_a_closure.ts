// open: 3:14, 3:37
class N { constructor(readonly kind: number) {} }
function use(n: N): number { return n.kind; }
export function f(all: N[]): number {
  let one: N | undefined = undefined;
  all.forEach((a) => { one = a.kind > 1 ? a : undefined; });
  if (one === undefined) one = new N(1);
  all.forEach((a) => { if (a.kind > 5) one = undefined; });
  return use(one);
}
f([new N(2)]); try { f([new N(9)]); } catch { /* */ }

// open:
class N { constructor(readonly kind: number, readonly e: N | undefined) {} }
function use(n: N): number { return n.kind; }
export function f(b: N | undefined, rs: N[]): number {
  let single: N | undefined = undefined;
  if (b !== undefined && b.kind !== 1) single = b;
  else { if (b === undefined) return 0; if (rs.length !== 1) return 0; single = rs[0]!.e; if (single === undefined) return 0; }
  return use(single);
}
f(new N(1, undefined), [new N(1, new N(2, undefined))]); f(undefined, []); f(new N(2, undefined), []);

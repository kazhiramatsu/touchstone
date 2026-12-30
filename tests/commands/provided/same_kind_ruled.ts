// `A.prototype` and `B.prototype` share the test `["made", "prototype"]`: deleting `.toString` has no rule only on `A.prototype`, so no condition may drop `B.prototype`.
class A { toString(): string { return "a"; } }
class B { tag = 1; }
export function f(which: number): number {
  const p: any = which === 0 ? { toString: 1 } : which === 1 ? A.prototype : B.prototype;
  delete p.toString;
  return which;
}

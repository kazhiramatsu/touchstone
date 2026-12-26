// open: 5:15, 5:32, 12:3, 62:15, 69:17, 80:19, 91:15, 99:19, 104:19, 112:19, 115:19, 118:19, 121:9, 121:17, 131:17, 137:17, 143:17, 152:15, 159:15, 164:15, 172:15, 177:1, 180:9, 183:9, 185:9, 202:68, 210:32, 217:50, 221:46, 222:10, 222:24, 222:42, 225:54
// Unified flow-sensitive reaching values for 1-level properties (strict mode): stores, equivalent forms, and invalidation.
class A { kind = "a"; v = 1; }
const make = (): A => new A();
const useA = (x: A): number => x.v;
let flip = false;
const coin = (): boolean => (flip = !flip);

class Box {
  k: A | undefined = undefined;
  #priv: A | undefined = undefined;
  bits: number = 0;
  fillPrivate(): number {
    if (this.#priv === undefined) this.#priv = make();
    return useA(this.#priv);
  }
}

const gBox = new Box();
const clearG = (): void => { gBox.k = undefined; };

// 1. Equivalent syntactic forms: dot, bracket, parens, ??, ??=, ||=, destructuring, lazy field with pre-write call
export function goodPropForms(b: Box): number {
  clearG();
  if (b.k === undefined) { clearG(); b.k = make(); }
  const r1: A = b.k;
  const b2 = new Box();
  b2["k"] = make();
  const r2: A = b2["k"];
  const b3 = new Box();
  (b3.k) = make();
  const r3 = useA(b3.k);
  const b4 = new Box();
  b4.k ??= make();
  const r4 = useA(b4.k);
  const b5 = new Box();
  b5["k"] ??= make();
  const r5 = useA(b5["k"]);
  const b6 = new Box();
  b6.k ||= make();
  const r6 = useA(b6.k);
  const b7 = new Box();
  ({ k: b7.k } = { k: make() });
  const r7 = useA(b7.k);
  const b8 = new Box();
  ({ k: b8["k"] } = { k: make() });
  const r8 = useA(b8.k);
  return r1.v + r2.v + r3 + r4 + r5 + r6 + r7 + r8 + b.fillPrivate();
}

// 2. Branch-skipping: early return with mutating call, short-circuit &&/||/??/?:
export function goodBranchSkips(b: Box): number {
  if (b.k === undefined) { clearG(); return 0; }
  const r1 = useA(b.k);
  const r2 = b.k !== undefined ? useA(b.k) : (clearG(), 0);
  return r1 + r2;
}

// 3. Adversarial: post-write call in then branch invalidates lazy field
export function badPostWriteCall(b: Box): number {
  if (b.k === undefined) { b.k = make(); clearG(); }
  return useA(b.k as unknown as A);
}

// 4. Adversarial: mutating else-branch without return merges skip intersection (must stay open!)
export function badIntersectSkip(b: Box): number {
  if (b.k !== undefined) {
    if (coin()) { void 1; } else { clearG(); }
    return useA(b.k as unknown as A);
  }
  return 0;
}

// 5. Adversarial: loop continue after mutating call invalidates pre-loop property narrowing
export function badLoopContinueSkip(b: Box): number {
  let sum = 0;
  if (b.k !== undefined) {
    for (let i = 0; i < 2; i++) {
      if (i === 0) { clearG(); continue; }
      sum += useA(b.k as unknown as A);
    }
  }
  return sum;
}

// 6. Adversarial: base mutated during RHS of `b.k = (b = other, make())`
export function badReceiverMutatedInRhs(): number {
  let b = new Box();
  const other = new Box();
  b.k = (b = other, make());
  return useA(b.k as unknown as A);
}

// 7. Adversarial: base reassigned after store, and base assigned by closure
export function badBaseChanged(): number {
  let b = new Box();
  b.k = make();
  b = new Box();
  const r1 = useA(b.k as unknown as A);
  let c = new Box();
  const swap = (): void => { c = new Box(); };
  c.k = make();
  swap();
  const r2 = useA(c.k as unknown as A);
  return r1 + r2;
}

// 8. Adversarial: delete, dynamic delete, dynamic bracket store, bitwise update (inOne)
export function badDeletesAndUpdates(b: Box, dyn: string): number {
  b.k = make();
  delete (b as any).k;
  const r1 = useA(b.k as unknown as A);
  b.k = make();
  delete (b as any)[dyn];
  const r2 = useA(b.k as unknown as A);
  b.k = make();
  (b as any)[dyn] = undefined;
  const r3 = useA(b.k as unknown as A);
  b.bits = 1;
  b.bits |= 2;
  const r4: 1 = b.bits as unknown as 1;
  return r1 + r2 + r3 + r4;
}

// 9. Adversarial: loop back-edge property write & delete & base reassignment
export function badLoopPropBackEdge(): number {
  const b = new Box();
  b.k = make();
  let sum = 0;
  for (let i = 0; i < 2; i++) {
    sum += useA(b.k as unknown as A);
    b.k = undefined;
  }
  const c = new Box();
  c.k = make();
  for (let i = 0; i < 2; i++) {
    sum += useA(c.k as unknown as A);
    delete (c as any).k;
  }
  let d = new Box();
  d.k = make();
  for (let i = 0; i < 2; i++) {
    sum += useA(d.k as unknown as A);
    d = new Box();
  }
  return sum;
}

// 10. Adversarial: try/finally mutating property
export function badTryFinallyProp(b: Box): number {
  try { b.k = make(); } finally { if (coin()) b.k = undefined; }
  return useA(b.k as unknown as A);
}

// 11. Adversarial: await, yield, using block exit kill tracked properties
export async function badAwaitProp(b: Box): Promise<number> {
  b.k = make();
  await Promise.resolve();
  return useA(b.k as unknown as A);
}
export function* badYieldProp(b: Box): Generator<number, number, void> {
  b.k = make();
  yield 1;
  return useA(b.k as unknown as A);
}
export function badUsingProp(b: Box): number {
  {
    using _d = { [Symbol.dispose](): void { b.k = undefined; } };
    b.k = make();
    void _d;
  }
  return useA(b.k as unknown as A);
}

// 12. Adversarial: unsafe property names (`Array.length` coercion, TypedArray canonical numeric keys,
//     and deleted array method read via `.apply` after store-narrowing) + 2-level path in `for` incrementor
export function badUnsafePropNames(): number {
  const arr: any = [];
  arr.length = "5";
  const rLen: string = arr.length;
  const u8: any = new Uint8Array(4);
  u8["-0"] = "hi";
  const rNegZero: string = u8["-0"];
  u8["-1"] = "hi";
  const rNegOne: string = u8["-1"];
  const xs: any[] = [1];
  const resetPush = (): void => { delete (xs as any).push; };
  (xs as any).push = (): number => 0;
  resetPush();
  (xs as any).push.apply(xs, [2]);
  const nDot: number | undefined = xs[1];
  const ys: any[] = [1];
  const resetBracket = (): void => { delete (ys as any)["push"]; };
  (ys as any)["push"] = (): number => 0;
  resetBracket();
  (ys as any)["push"].apply(ys, [2]);
  const nBracket: number | undefined = ys[1];
  let deep: { inner: Box } = { inner: new Box() };
  deep.inner.k = make();
  const otherDeep: { inner: Box } = { inner: new Box() };
  let deepSum = 0;
  for (let j = 0; deep.inner.k !== undefined; j++, deepSum += useA(deep.inner.k as unknown as A)) {
    if (j === 0) deep = otherDeep;
    else break;
  }
  let d2: { inner: Box } = { inner: new Box() };
  d2.inner.k = make();
  if (d2.inner.k !== undefined) {
    switch (0 as number) {
      default: deepSum += useA(d2.inner.k as unknown as A); break;
      case (d2 = otherDeep, 1): break;
    }
  }
  let d3: { inner: Box } = { inner: new Box() };
  d3.inner.k = make();
  let t3 = 0;
  if (d3.inner.k !== undefined) { [d3, t3 = useA(d3.inner.k as unknown as A)] = [otherDeep]; deepSum += t3; }
  let d4: { inner: Box } = { inner: new Box() };
  d4.inner.k = make();
  let t4 = 0;
  if (d4.inner.k !== undefined) { [t4 = useA(d4.inner.k as unknown as A)] = (d4 = otherDeep, []); deepSum += t4; }
  return rLen.length + rNegZero.length + rNegOne.length + (nDot ?? 0) + (nBracket ?? 0) + deepSum;
}

const safe = (f: () => number): void => { try { void f(); } catch { } };
safe(() => goodPropForms(new Box()));
safe(() => goodBranchSkips(new Box()));
gBox.k = new A();
safe(() => goodBranchSkips(gBox));
gBox.k = undefined;
safe(() => badPostWriteCall(gBox));
gBox.k = new A();
safe(() => badIntersectSkip(gBox));
gBox.k = new A();
safe(() => badLoopContinueSkip(gBox));
safe(badReceiverMutatedInRhs);
safe(badBaseChanged);
safe(() => badDeletesAndUpdates(new Box(), "k"));
safe(badLoopPropBackEdge);
safe(() => badTryFinallyProp(new Box()));
void badAwaitProp(gBox).catch(() => { });
{ const g = badYieldProp(gBox); g.next(); gBox.k = undefined; try { g.next(); } catch { } }
safe(() => badUsingProp(new Box()));
safe(badUnsafePropNames);
// in part: 242:33, 242:69

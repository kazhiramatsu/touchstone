// open: 26:35, 151:9, 153:10, 154:11, 161:9, 163:5, 163:5, 164:11, 171:9, 173:5, 173:5, 174:11, 181:9, 183:15, 183:15, 184:11, 192:9, 194:21, 195:11, 202:9, 204:20, 205:11, 213:9, 215:25, 215:25, 216:11, 223:9, 225:27, 226:11, 237:11, 249:11, 257:16, 261:11, 272:11, 282:11, 289:11, 296:11, 305:11, 315:11, 325:11, 335:11, 343:36, 347:11
// in part: 55:3, 79:11, 191:9, 212:9
class T { constructor(readonly v: number) {} }
class Box { item: T | undefined = new T(1); }
class UserTable {
  private readonly items: number[] = [];
  get(i: number): number | undefined { return this.items[i]; }
  add(x: number): void { this.items.push(x); }
}
class TypeMapper {
  map(t: T): T { return t; }
}
class WithMethod {
  private readonly vals: T[] = [new T(2)];
  items(): T[] { return this.vals.slice(); }
}
class UnrelatedWithGetter {
  private raw: T[] | undefined = undefined;
  get items(): T[] | undefined { return this.raw; }
}
class SafeDisp {
  work(): number { return 1; }
}
const unknownFns: (() => void)[] = [];
class WildSubDisp extends SafeDisp {
  override work(): number { const f = unknownFns[0]; if (f) f(); return 2; }
}
class BaseM { m(): number { return 1; } }
class MidAcc extends BaseM {
  private readonly target: Box;
  constructor(b: Box) { super(); this.target = b; }
  get m(): () => number { this.target.item = undefined; return () => 2; }
}
class SubInheritsAcc extends MidAcc {}
class BaseM2 { m2(): number { return 1; } }
class MidPureAcc2 extends BaseM2 {
  private readonly target: Box;
  constructor(b: Box) { super(); this.target = b; }
  get m2(): () => number {
    const t = this.target;
    return () => { t.item = undefined; return 2; };
  }
}

const use = (t: T): number => t.v;
const sink: number[] = [];
const record = (t: T | undefined): void => { sink.push(t === undefined ? -1 : use(t)); };

// ---- POSITIVE CASES (all MUST be proved) ----
function posBuiltins(
  box: Box,
  m: Map<string, number>,
  s: Set<number>,
  xs: number[],
  ta: Int32Array,
  tArg: T | undefined,
): number {
  let out = 0;
  if (tArg !== undefined && box.item !== undefined) {
    // 0-arg builtins inside a narrowed branch (tests `libraryPlaceNames` propagation through `guarded()`)
    const m0 = new Map<string, number>();
    const s0 = new Set<number>();
    const wm0 = new WeakMap<object, number>();
    const ws0 = new WeakSet<object>();
    const e0 = new Error();
    const e1 = new Error("msg");
    const e2 = new Error("msg", { cause: 42 });
    const te = new TypeError("bad");
    // 1-arg Map/Set/WeakMap/WeakSet from safe built-in containers
    const m1 = new Map(m);
    const s1 = new Set(xs);
    const s2 = new Set(s);
    const s3 = new Set(ta);
    const s4 = new Set(m.values());
    const wm1 = new WeakMap([[tArg, 1]]);
    const ws1 = new WeakSet([tArg]);
    // Atomics and TypedArray(number)
    void Atomics.add(ta, 0, 1);
    const ta2 = new Uint8Array(16);
    void [m0, s0, wm0, ws0, m1, s1, s2, s3, s4, wm1, ws1, e0, e1, e2, te, ta2];
    const proved: T = box.item;
    out += use(proved);
  }
  return out;
}

function posLibraryMethods(box: Box, xs: number[], txt: string): number {
  let out = 0;
  if (box.item !== undefined) {
    const nums = xs.map((n) => n + 1);
    void nums.filter((n) => n > 0);
    void nums.some((n) => n === 1);
    void nums.every((n) => n >= 0);
    void nums.find((n) => n > 0);
    void nums.findIndex((n) => n === 1);
    void nums.slice().sort((a, b) => a - b);
    void nums.join(",");
    void [[1, 2], [3]].join(",");
    void txt.replaceAll("a", "b");
    void txt.split("/");
    void JSON.stringify(txt);
    void JSON.stringify(123);
    const proved: T = box.item;
    out += use(proved);
  }
  return out;
}

function posCallbacksAndDispatch(
  box: Box,
  m: Map<string, number>,
  wm: WeakMap<object, number>,
  ws: WeakSet<object>,
  tbl: UserTable,
  mapper: TypeMapper,
  wmObj: WithMethod,
  tArg: T,
  cond: boolean,
): number {
  let out = 0;
  if (box.item !== undefined) {
    // WeakMap / WeakSet / Map methods alongside UserTable.get / UserTable.add
    m.set("a", 1);
    wm.set(tArg, 1);
    void wm.get(tArg);
    ws.add(tArg);
    void ws.has(tArg);
    tbl.add(1);
    void tbl.get(0);
    // Method named `map` on a non-array class taking a non-function parameter `tArg`
    void mapper.map(tArg);
    // Method named `items` when an unrelated class has `get items()`
    void wmObj.items();
    // Variable-held finite union of pure functions and chained parameter forwarding
    const p1 = (n: number): number => n + 1;
    const p2 = (n: number): number => n + 2;
    const chosen = cond ? p1 : p2;
    const forward1 = (f: (n: number) => number, k: number): number => forward2(f, k);
    const forward2 = (f: (n: number) => number, k: number): number => f(k);
    void chosen(1);
    void forward1(chosen, 2);
    const proved: T = box.item;
    out += use(proved);
  }
  return out;
}

// ---- ADVERSARIAL CASES (each MUST stay open!) ----
function badNestedJoin(): void {
  const b = new Box();
  const evil = { toString(): string { b.item = undefined; return "x"; } };
  if (b.item !== undefined) {
    void [[[evil]]].join(",");
    const x: T = b.item;
    record(x);
  }
}

function badSortNoComparator(): void {
  const b = new Box();
  const evil = { toString(): string { b.item = undefined; return "a"; } };
  if (b.item !== undefined) {
    [evil, evil].sort();
    const x: T = b.item;
    record(x);
  }
}

function badSortUndefinedComparator(): void {
  const b = new Box();
  const evil = { toString(): string { b.item = undefined; return "a"; } };
  if (b.item !== undefined) {
    [evil, evil].sort(undefined);
    const x: T = b.item;
    record(x);
  }
}

function badErrorCoerce(): void {
  const b = new Box();
  const evil = { toString(): string { b.item = undefined; return "e"; } };
  if (b.item !== undefined) {
    new Error([evil] as unknown as string);
    const x: T = b.item;
    record(x);
  }
}

function badAtomicsCoerce(): void {
  const b = new Box();
  const ta = new Int32Array(4);
  const evil = { valueOf(): number { b.item = undefined; return 0; } };
  if (b.item !== undefined) {
    Atomics.add(ta, evil as unknown as number, 1);
    const x: T = b.item;
    record(x);
  }
}

function badTypedArrayObject(): void {
  const b = new Box();
  const evil = { valueOf(): number { b.item = undefined; return 1; } };
  if (b.item !== undefined) {
    new Uint8Array([evil] as unknown as number[]);
    const x: T = b.item;
    record(x);
  }
}

function badTypedArrayOffset(): void {
  const b = new Box();
  const buf = new ArrayBuffer(8);
  const evil = { valueOf(): number { b.item = undefined; return 0; } };
  if (b.item !== undefined) {
    new Uint8Array(buf, evil as unknown as number);
    const x: T = b.item;
    record(x);
  }
}

function badReplaceAllCoerce(): void {
  const b = new Box();
  const evil = { toString(): string { b.item = undefined; return "x"; } };
  if (b.item !== undefined) {
    "abc".replaceAll("a", evil as unknown as string);
    const x: T = b.item;
    record(x);
  }
}

function badDefaultParamCb(): void {
  const b = new Box();
  const clear = (): void => { b.item = undefined; };
  const run = (f: () => void = clear): void => { f(); };
  if (b.item !== undefined) {
    run();
    const x: T = b.item;
    record(x);
  }
}

function badMutatedParamCb(): void {
  const b = new Box();
  const pure = (): void => {};
  const clear = (): void => { b.item = undefined; };
  const run = (f: () => void): void => { f = clear; f(); };
  if (b.item !== undefined) {
    run(pure);
    const x: T = b.item;
    record(x);
  }
}

function badSpreadParamCb(): void {
  const b = new Box();
  const clear = (): void => { b.item = undefined; };
  const run = (f: () => void): void => { f(); };
  const args: [() => void] = [clear];
  if (b.item !== undefined) {
    run(...args);
    const x: T = b.item;
    record(x);
  }
}

function badWildSubclass(): void {
  const b = new Box();
  unknownFns.push(() => { b.item = undefined; });
  const d: SafeDisp = new WildSubDisp();
  if (b.item !== undefined) {
    d.work();
    const x: T = b.item;
    record(x);
  }
}

function badMixedGetterInheritance(): void {
  const b = new Box();
  const obj: BaseM = new SubInheritsAcc(b);
  if (b.item !== undefined) {
    obj.m();
    const x: T = b.item;
    record(x);
  }
  const b2 = new Box();
  const sub: SubInheritsAcc = new SubInheritsAcc(b2);
  if (b2.item !== undefined) {
    sub.m();
    const x: T = b2.item;
    record(x);
  }
  const b3 = new Box();
  const pureAcc: BaseM2 = new MidPureAcc2(b3);
  if (b3.item !== undefined) {
    pureAcc.m2();
    const x: T = b3.item;
    record(x);
  }
}

function badJsonReplacer(): void {
  const b = new Box();
  if (b.item !== undefined) {
    JSON.stringify({ a: 1 }, (_k, v) => { b.item = undefined; return v; });
    const x: T = b.item;
    record(x);
  }
}

function badObjectAssign(): void {
  const b = new Box();
  const dst: { item?: T | undefined } = b;
  if (b.item !== undefined) {
    Object.assign(dst, { item: undefined });
    const x: T = b.item;
    record(x);
  }
}

function badIteratorHelper(): void {
  const b = new Box();
  const it = [1].values().map((n) => { b.item = undefined; return n; });
  if (b.item !== undefined) {
    new Set(it);
    const x: T = b.item;
    record(x);
  }
}

function badGeneratorSet(): void {
  const b = new Box();
  function* gen(): Generator<number> { b.item = undefined; yield 1; }
  if (b.item !== undefined) {
    new Set(gen());
    const x: T = b.item;
    record(x);
  }
}

function badTwoHopAny(): void {
  const b = new Box();
  unknownFns.push(() => { b.item = undefined; });
  const hop2 = (): void => { const f = unknownFns[0]; if (f) f(); };
  const hop1 = (): void => { hop2(); };
  if (b.item !== undefined) {
    hop1();
    const x: T = b.item;
    record(x);
  }
}

const b0 = new Box();
if (Math.random() < 0) b0.item = undefined;
const m0 = new Map<string, number>([["k", 1]]);
const s0 = new Set<number>([1]);
const wm0 = new WeakMap<object, number>();
const ws0 = new WeakSet<object>();
const tbl0 = new UserTable();
const mp0 = new TypeMapper();
const withM = new WithMethod();
void new UnrelatedWithGetter().items;
const ok = posBuiltins(b0, m0, s0, [1, 2], new Int32Array(4), new T(9)) + posLibraryMethods(b0, [1, 2], "a/b") + posCallbacksAndDispatch(b0, m0, wm0, ws0, tbl0, mp0, withM, new T(9), Math.random() >= 0);
badNestedJoin();
badSortNoComparator();
badSortUndefinedComparator();
badErrorCoerce();
badAtomicsCoerce();
badTypedArrayObject();
badTypedArrayOffset();
badReplaceAllCoerce();
badDefaultParamCb();
badMutatedParamCb();
badSpreadParamCb();
badWildSubclass();
badMixedGetterInheritance();
badJsonReplacer();
badObjectAssign();
badIteratorHelper();
badGeneratorSet();
badTwoHopAny();
console.log(ok, sink.length);

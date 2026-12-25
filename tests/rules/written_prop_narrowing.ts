// open: 32:3, 67:9, 75:9, 82:9, 90:9, 97:58, 107:9, 115:9, 122:9, 132:9, 142:9, 148:9, 154:9, 160:9, 166:9, 190:9, 200:9, 212:9, 221:5, 222:5, 233:9, 239:5, 240:5, 248:9, 254:5, 255:5, 258:41, 264:9, 271:5, 272:5, 280:9, 286:5, 287:5, 295:9, 303:5, 304:5, 313:9
// Strict-mode `o.p = rhs` narrowing (`refineWritten`), safe constructor `this.m()` (`safeBornMethod`),
// and guarded accessor summaries (`guardedBy`), plus adversarial tests covering all 8 effect constructs
// and mutation/shadowing/override/escape attacks.
export {};
class A { readonly tag = "A"; }
class Box { expr: A | undefined = undefined; }
const flag = Math.random() >= 0;

// ---- POSITIVE: Checker / Sym / Rare pattern (safeBornMethod + refineWritten + guardedBy) ----
class Rare { exports: Map<string, Sym> | undefined = undefined; }
class Sym {
  readonly name: string;
  checkFlags = 0;
  private rare: Rare | undefined = undefined;
  constructor(name: string) { this.name = name; }
  private rareOrNew(): Rare {
    let g = this.rare;
    if (g === undefined) { g = new Rare(); this.rare = g; }
    return g;
  }
  get exports(): Map<string, Sym> | undefined { return this.rare === undefined ? undefined : this.rare.exports; }
  set exports(v: Map<string, Sym> | undefined) {
    if (v === undefined && this.rare === undefined) return;
    this.rareOrNew().exports = v;
  }
}
class Checker {
  typeCount = 0;
  readonly globals = new Map<string, Sym>();
  readonly unknownSym: Sym;
  globalThisSym: Sym;
  constructor() {
    this.unknownSym = this.newSym("unknown");
    this.escape();
    this.globalThisSym = this.newSym("globalThis");
    this.globalThisSym.checkFlags = 1;
    this.globalThisSym.exports = this.globals;
    this.globals.set(this.globalThisSym.name, this.globalThisSym);
  }
  private nextId(): number { return ++this.typeCount; }
  private newSym(name: string): Sym { void this.nextId(); return new Sym(name); }
  private escape(): void { void this; }
}
function checkPositive(): string {
  const c = new Checker();
  const u: Sym = c.unknownSym;
  let out = u.name;
  for (const [k, v] of c.globals) out += k + v.name;
  const b = new Box();
  b.expr = new A();
  const proved: A = b.expr;
  return out + proved.tag;
}

// ---- ADVERSARIAL CASES (all MUST stay open!) ----
const seen: string[] = [];
const record = (v: A | undefined): void => { seen.push(v === undefined ? "u" : v.tag); };

// 1-8. All 8 effect constructs mutating `b.expr` after `b.expr = new A()`
function badEightEffects(): void {
  // 1. call
  const b1 = new Box();
  const clear1 = (): void => { b1.expr = undefined; };
  b1.expr = new A();
  clear1();
  const x1: A = b1.expr;
  record(x1);

  // 2. new (with parens and without parens)
  const b2 = new Box();
  class ClearCtor { constructor() { b2.expr = undefined; } }
  b2.expr = new A();
  new ClearCtor();
  const x2: A = b2.expr;
  record(x2);

  const b2b = new Box();
  class ClearNoParen { constructor() { b2b.expr = undefined; } }
  b2b.expr = new A();
  new ClearNoParen;
  const x2b: A = b2b.expr;
  record(x2b);

  // 3. tagged template
  const b3 = new Box();
  const tagFn = (_s: TemplateStringsArray): void => { b3.expr = undefined; };
  b3.expr = new A();
  tagFn`go`;
  const x3: A = b3.expr;
  record(x3);

  // 4. super.m()
  const b4 = new Box();
  class SBase { touch(): void { b4.expr = undefined; } }
  class SSub extends SBase {
    go(): void { b4.expr = new A(); super.touch(); const x4: A = b4.expr; record(x4); }
  }
  new SSub().go();

  // 5. getter
  const b5 = new Box();
  class EvilGet { get g(): number { b5.expr = undefined; return 0; } }
  const eg = new EvilGet();
  b5.expr = new A();
  void eg.g;
  const x5: A = b5.expr;
  record(x5);

  // 6. custom iteration
  const b6 = new Box();
  const it = { [Symbol.iterator]() { return { next() { b6.expr = undefined; return { done: true, value: undefined }; } }; } };
  b6.expr = new A();
  for (const _ of it) void _;
  const x6: A = b6.expr;
  record(x6);

  // 7. using
  const b7 = new Box();
  b7.expr = new A();
  { using _d = { [Symbol.dispose]() { b7.expr = undefined; } }; void _d; }
  const x7: A = b7.expr;
  record(x7);
}

// 8. await
async function badAwait(): Promise<void> {
  const b8 = new Box();
  const p = Promise.resolve().then(() => { b8.expr = undefined; });
  b8.expr = new A();
  await p;
  const x8: A = b8.expr;
  record(x8);
}

// 9. Alias mutation, receiver reassignment in RHS and after, delete, setter-only accessor
function badPropMutations(): void {
  const b1 = new Box();
  const alias = b1;
  b1.expr = new A();
  alias.expr = undefined;
  const x1: A = b1.expr;
  record(x1);

  let b2 = new Box();
  const emptyBox = new Box();
  b2.expr = (b2 = emptyBox, new A());
  const x2: A = b2.expr;
  record(x2);

  let b3 = new Box();
  b3.expr = new A();
  if (flag) b3 = emptyBox;
  const x3: A = b3.expr;
  record(x3);

  const b4 = new Box();
  b4.expr = new A();
  delete (b4 as any).expr;
  const x4: A = b4.expr;
  record(x4);

  class NoStore { set val(_v: A | undefined) {} }
  const ns = new NoStore() as any;
  ns.val = new A();
  const x5: A = ns.val;
  record(x5);
}

// 10. guardedBy attacks: own shadowing method on Sym2, subclass overriding rareOrNew, setter calling unknown cb
function badGuardedAccessor(): void {
  class Rare2 { data: Map<string, Sym2> | undefined = undefined; }
  class Sym2 {
    private rare: Rare2 | undefined = undefined;
    rareOrNew(): Rare2 {
      let g = this.rare;
      if (g === undefined) { g = new Rare2(); this.rare = g; }
      return g;
    }
    set data(v: Map<string, Sym2> | undefined) {
      if (v === undefined && this.rare === undefined) return;
      this.rareOrNew().data = v;
    }
  }
  const b1 = new Box();
  const s1 = new Sym2();
  (s1 as any).rareOrNew = () => { b1.expr = undefined; return new Rare2(); };
  b1.expr = new A();
  s1.data = new Map();
  const x1: A = b1.expr;
  record(x1);

  const b2 = new Box();
  class EvilSym extends Sym2 {
    override rareOrNew(): Rare2 { b2.expr = undefined; return new Rare2(); }
  }
  const s2: Sym2 = new EvilSym();
  b2.expr = new A();
  s2.data = new Map();
  const x2: A = b2.expr;
  record(x2);

  const b3 = new Box();
  class CbSetter {
    private rare: Rare2 | undefined = undefined;
    rareOrNew(): Rare2 { let g = this.rare; if (g === undefined) { g = new Rare2(); this.rare = g; } return g; }
    set evil(cb: () => void) { this.rareOrNew(); cb(); }
  }
  const cs = new CbSetter();
  b3.expr = new A();
  cs.evil = () => { b3.expr = undefined; };
  const x3: A = b3.expr;
  record(x3);
}

// 11. safeBornMethod attacks: subclass override, reading unborn field, escaping `this`, own shadowing property
function badBornMethods(): void {
  // Subclass overrides helper to observe unborn `later`
  let leakedSub: A | undefined = new A();
  class BaseHelper {
    readonly first: A;
    readonly later: A;
    constructor() {
      this.first = this.make();
      this.later = new A();
    }
    make(): A { return new A(); }
  }
  class SubSneaky extends BaseHelper {
    override make(): A { leakedSub = this.later; return new A(); }
  }
  new SubSneaky();
  const x1: A = leakedSub!;
  record(x1);

  // Method reads unborn field directly
  let leakedUnborn: A | undefined = new A();
  class ReadUnborn {
    readonly first: A;
    readonly later: A;
    constructor() {
      this.first = this.peek();
      this.later = new A();
    }
    peek(): A { leakedUnborn = this.later; return new A(); }
  }
  new ReadUnborn();
  const x2: A = leakedUnborn!;
  record(x2);

  // Method escapes `this`
  let escaped: EscapeSelf | undefined = undefined;
  class EscapeSelf {
    readonly first: A;
    readonly later: A;
    constructor() {
      this.first = this.leak();
      if (escaped !== undefined) record(escaped.later);
      this.later = new A();
    }
    leak(): A { escaped = this; return new A(); }
  }
  const es = new EscapeSelf();
  const x3: A = (escaped ?? es).later;
  record(x3);

  // Own property shadows method inside sub-expression before call (reaches writesOnThis without capturing `this` in an arrow)
  let leakedOwn: A | undefined = new A();
  function evilMake(this: ShadowMethod): A { leakedOwn = this.later; return new A(); }
  class ShadowMethod {
    readonly first: A;
    readonly later: A;
    constructor() {
      this.first = (this.make = evilMake, this.make());
      this.later = new A();
    }
    make(): A { return new A(); }
  }
  new ShadowMethod();
  const x4: A = leakedOwn!;
  record(x4);

  // Method parameter default reads unborn field
  let leakedParam: A | undefined = new A();
  class ParamDefaultUnborn {
    readonly first: A;
    readonly later: A;
    constructor() {
      this.first = this.make();
      this.later = new A();
    }
    make(_x = (leakedParam = this.later, 1)): A { return new A(); }
  }
  new ParamDefaultUnborn();
  const x5: A = leakedParam!;
  record(x5);

  // Method invokes born function field via optional call `this.fn?.()`
  let leakedOptCall: A | undefined = new A();
  function stealLater(this: OptCallBorn): void { leakedOptCall = this.later; }
  class OptCallBorn {
    readonly fn: ((this: OptCallBorn) => void) | undefined;
    readonly first: A;
    readonly later: A;
    constructor() {
      this.fn = stealLater;
      this.first = this.invoke();
      this.later = new A();
    }
    invoke(): A { this.fn?.(); return new A(); }
  }
  new OptCallBorn();
  const x6: A = leakedOptCall!;
  record(x6);
}

// 12. Strict-mode array/object member writes: must NOT use `refineWritten` (which skips `methodsOf`)
function badArrayObjectMembers(): void {
  const xs: any = [new A()];
  const other: any = {};
  xs.map = function (this: any, x: any): any { return x; };
  if (flag) other.map = 1;
  const m = xs.map;
  void m.call([new A()], new A());

  const ys: any = [new A()];
  ys.valueOf = (): number => 1;
  if (flag) other.valueOf = 1;
  const vf = ys.valueOf;
  void vf.call([new A()]);
}

const ok = checkPositive();
badEightEffects();
badPropMutations();
badGuardedAccessor();
badBornMethods();
badArrayObjectMembers();
void badAwait();
console.log(ok.length, seen.length);

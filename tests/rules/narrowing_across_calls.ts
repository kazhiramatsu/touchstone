// open: 82:48, 85:86, 93:55, 97:56, 101:56, 106:55, 110:63, 114:42, 114:58, 118:41, 118:58, 125:49, 130:50, 138:50, 143:68, 153:56, 160:66, 168:11, 177:47, 184:9, 184:28, 185:32, 185:55, 193:54, 198:56
// Narrowing and array bounds survive across:
// - array indexing/iteration even when another class has `get length()` (`isNumberKey` excludes `"length"`)
// - `new C()` / `new C` / `super()` / zero-arg `new Map()`/`Set()`/`Date()`/`Error()`
// - method calls on known program classes (`this.space()` -> `this.writer.write(' ')`) even when another class has an unsafe same-named method
// Adversarial cases covering all 8 effect constructs (call, `new` with/without parens, tagged template, `super`, getter, iteration, `using`, `await`)
// plus receiver type lies, unsafe overriding subclasses, own shadowing properties, and multi-arg built-in constructors MUST stay open.
class A { readonly tag = "A"; }
class B { readonly tag = "B"; }
class Box { expr: A | undefined = new A(); }
const flag = Math.random() >= 0;

// Unrelated class with `get length()` MUST NOT poison `numbered` for array reads/loops/writes
class HasLenGetter {
  private readonly items: number[] = [1, 2];
  get length(): number { return this.items.length; }
}

// Safe writer & printer hierarchy mirroring `this.space()` -> `this.writer.write(' ')`
class SafeWriter {
  out = "";
  private indent = 0;
  private step1(): void { this.indent += 0; }
  private step2(): void { this.step1(); }
  private step3(): void { this.step2(); }
  private step4(): void { this.step3(); }
  private step5(): void { this.step4(); }
  write(s: string): void { this.step5(); this.out += s; }
  tag(parts: TemplateStringsArray): void { this.out += parts[0]!; }
}
class UnrelatedUnsafeWriter {
  write(_s: string, cb?: () => void): void { if (cb) cb(); }
}
class SafeBase {
  readonly baseVal: number;
  constructor(v = 1) { this.baseVal = v; }
}
class SafeSub extends SafeBase {
  readonly extra = 2;
  constructor(v = 3) { super(v); }
}
class Printer {
  readonly writer = new SafeWriter();
  space(): void { this.writer.write(" "); }
  run(box: Box, xs: A[]): string {
    let res = "";
    const hl = new HasLenGetter();
    void hl.length;
    if (box.expr !== undefined) {
      const m = new Map<string, number>();
      const st = new Set<string>();
      const dt = new Date();
      const er = new Error("ok");
      const s1 = new SafeSub(1);
      const s2 = new SafeSub;
      void [m, st, dt, er, s1, s2];
      for (const x of xs) res += x.tag;
      for (let i = 0; i < xs.length; i++) {
        const y = xs[i]!;
        res += y.tag;
        xs[i] = y;
      }
      const copy = [...xs];
      copy.push(box.expr);
      this.space();
      this.writer.tag`ok`;
      const proved: A = box.expr;
      res += proved.tag;
    }
    return res + this.writer.out;
  }
}

// ---- ADVERSARIAL CASES (all 8 constructs + method dispatch attacks; each has its own open goal!) ----
const seen: string[] = [];
const record = (v: A | B | undefined): void => { seen.push(v === undefined ? "undef" : v.tag); };

// 1. Function call (direct and unknown callback)
function badCalls(): void {
  const b1 = new Box();
  const clear1 = (): void => { b1.expr = undefined; };
  if (b1.expr !== undefined) { clear1(); const x: A = b1.expr; record(x); }

  const b2 = new Box();
  const runCb = (cb: () => void): void => { if (b2.expr !== undefined) { cb(); const x: A = b2.expr; record(x); } };
  runCb(() => { b2.expr = undefined; });
}

// 2. `new` (with parens, without parens, field initializer, inherited ctor, reassigned ctor, built-in Map/Error/Date)
function badNews(): void {
  const b1 = new Box();
  class ClearCtor { constructor() { b1.expr = undefined; } }
  if (b1.expr !== undefined) { new ClearCtor(); const x: A = b1.expr; record(x); }

  const b2 = new Box();
  class ClearNoParen { constructor() { b2.expr = undefined; } }
  if (b2.expr !== undefined) { new ClearNoParen; const x: A = b2.expr; record(x); }

  const b3 = new Box();
  class ClearField { x = (b3.expr = undefined, 1); }
  if (b3.expr !== undefined) { new ClearField(); const x: A = b3.expr; record(x); }

  const b4 = new Box();
  class EvilBase { constructor() { b4.expr = undefined; } }
  class InheritEvil extends EvilBase {}
  if (b4.expr !== undefined) { new InheritEvil; const x: A = b4.expr; record(x); }

  const b6 = new Box();
  const iterMap = { [Symbol.iterator]() { return { next() { b6.expr = undefined; return { done: true, value: undefined as any }; } }; } };
  if (b6.expr !== undefined) { new Map(iterMap as any); const x: A = b6.expr; record(x); }

  const b7 = new Box();
  const evilMsg: any = { toString() { b7.expr = undefined; return "err"; } };
  if (b7.expr !== undefined) { new Error(evilMsg); const x: A = b7.expr; record(x); }

  const b8 = new Box();
  const evilDate: any = { valueOf() { b8.expr = undefined; return 0; } };
  if (b8.expr !== undefined) { new Date(evilDate); const x: A = b8.expr; record(x); }
}

// 3. Tagged template (plain function and method tag)
function badTags(): void {
  const b1 = new Box();
  const tagFn = (_s: TemplateStringsArray): void => { b1.expr = undefined; };
  if (b1.expr !== undefined) { tagFn`go`; const x: A = b1.expr; record(x); }

  const b2 = new Box();
  class TagMutator { tag(_s: TemplateStringsArray): void { b2.expr = undefined; } }
  const tm = new TagMutator();
  if (b2.expr !== undefined) { tm.tag`go`; const x: A = b2.expr; record(x); }
}

// 4. `super()` in constructor and `super.m()` in method
function badSuper(): void {
  const b1 = new Box();
  class SBase { constructor() { b1.expr = undefined; } }
  class SSub extends SBase { constructor() { super(); } }
  if (b1.expr !== undefined) { new SSub(); const x: A = b1.expr; record(x); }

  const b2 = new Box();
  class MBase { touch(): void { b2.expr = undefined; } }
  class MSub extends MBase {
    go(): void { if (b2.expr !== undefined) { super.touch(); const x: A = b2.expr; record(x); } }
  }
  new MSub().go();
}

// 5. Getter mutating narrowed field
function badGetter(): void {
  const b1 = new Box();
  class EvilGetter { get evilProp(): number { b1.expr = undefined; return 0; } }
  const el = new EvilGetter();
  if (b1.expr !== undefined) { void el.evilProp; const x: A = b1.expr; record(x); }
}

// 6. Custom iteration mutating narrowed field
function badIter(): void {
  const b1 = new Box();
  const it = { [Symbol.iterator]() { return { next() { b1.expr = undefined; return { done: true, value: undefined }; } }; } };
  if (b1.expr !== undefined) { for (const _ of it) void _; const x: A = b1.expr; record(x); }
}

// 7. `using` disposer mutating narrowed field
function badUsing(): void {
  const b1 = new Box();
  if (b1.expr !== undefined) {
    { using _d = { [Symbol.dispose]() { b1.expr = undefined; } }; void _d; }
    const x: A = b1.expr;
    record(x);
  }
}

// 8. `await` allowing concurrent microtask to mutate narrowed field
async function badAwait(): Promise<void> {
  const b1 = new Box();
  const p = Promise.resolve().then(() => { b1.expr = undefined; });
  if (b1.expr !== undefined) { await p; const x: A = b1.expr; record(x); }
}

// 9. Method dispatch attacks: type lie on receiver, unsafe overriding subclass (`badSubs`), own shadowing method (`own`)
function badMethodDispatch(): void {
  const b1 = new Box();
  class LieWriter { write(_s: string): void { b1.expr = undefined; } }
  const fake: SafeWriter = (new LieWriter() as unknown) as SafeWriter;
  if (b1.expr !== undefined) { fake.write("x"); const x: A = b1.expr; record(x); }

  const b2 = new Box();
  const killer = (): void => { b2.expr = undefined; };
  class BadSubWriter extends SafeWriter {
    override write(_s: string): void { const fn: () => void = killer; fn(); }
  }
  const sub: SafeWriter = new BadSubWriter();
  if (b2.expr !== undefined) { sub.write("x"); const x: A = b2.expr; record(x); }

  const b3 = new Box();
  const owned = new SafeWriter();
  (owned as any).write = () => { b3.expr = undefined; };
  if (b3.expr !== undefined) { owned.write("x"); const x: A = b3.expr; record(x); }
}

const p = new Printer();
const posBox = new Box();
if (Math.random() < 0) posBox.expr = undefined;
const ok = p.run(posBox, [new A()]);
new UnrelatedUnsafeWriter().write("u", () => {});
badCalls();
badNews();
badTags();
badSuper();
badGetter();
badIter();
badUsing();
badMethodDispatch();
void badAwait();
console.log(ok, seen.length);

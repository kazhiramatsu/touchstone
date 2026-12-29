// open: 6:3, 6:3, 25:7, 25:26, 28:7, 28:24, 28:40, 34:7, 35:7, 41:7, 41:25, 47:20, 47:49, 57:11, 58:25, 65:19, 72:20, 73:7, 94:5, 96:1, 97:1, 98:8, 101:5, 102:7, 103:18, 105:7, 108:18, 109:18, 109:51, 110:25, 113:7, 113:19, 114:7, 115:7, 115:19, 121:9, 130:9, 131:8, 138:1, 141:3, 141:9, 141:65, 141:71, 142:53, 143:3, 144:3, 144:13, 144:23, 144:33
// tested: 25:26, 28:15, 28:32, 28:53, 35:22, 41:15, 41:33, 57:19, 73:15, 95:17, 108:25, 109:25, 113:19, 114:19, 115:19, 121:16, 130:16, 149:1; throws: 47:20, 47:49, 65:19, 72:20, 96:1, 97:1, 98:8, 138:1; open: 6:3, 34:7, 35:7, 101:5, 102:7, 103:18, 105:7
// Non-null assertions (`x!`) under `--tested-casts`: checked where nullish may arrive, skipped where proved, unreached,
// in optional chains, write targets, callees, or definite-assignment declarations.
class A {
  a: string = "a";
  show(): string { return this.a; }
  tag(s: TemplateStringsArray): string { return `${s[0]}:${this.a}`; }
  optM?: (this: A) => string;
  optTag?: (this: A, s: TemplateStringsArray) => string;
  p: A | undefined;
}
class B { b: string = "b"; }
class NonNull { nn: string = "nn"; }
class Box { val: number = 1; tmp?: number = 2; C: typeof A = A; }
const flag = Math.random() >= 0;
const maybeA: A | undefined = flag ? new A() : undefined;
const nullA: A | null = flag ? new A() : null;
const maybeBox: Box | undefined = flag ? new Box() : undefined;
const maybeStr: string | null | undefined = flag ? "ok" : Math.random() < 0 ? null : undefined;

// 0. `class NonNull` cast BEFORE any tested `x!` so `$isNonNull` is taken first and non-null helper must rename to `$isNonNull_`
const heldMap = new Map<string, any>([["a", new A()], ["nn", new NonNull()]]);
function get<T>(k: string): T { return heldMap.get(k); }
const collide: NonNull = heldMap.get("nn") as NonNull;

// 1. Basic tested non-null assertions vs proved non-null assertions vs unreached
const t1: A = maybeA!, t2: A = nullA!, t3: string = maybeStr!;
const sureA: A = new A(), p1: A = sureA!, p2: string = "lit"!;
function dead(x: A | undefined): A { return x!; }
void dead;

// 2. Wrong non-null value (B) must stay open even with `--tested-casts`
const wrongNonNull: A | undefined = (flag ? new B() : undefined) as any;
const stillOpen: A = wrongNonNull!;

// 3. Single evaluation of expressions with side effects
let calls = 0, idx = 0;
const arr: (A | undefined)[] = [new A()];
const nextA = (): A | undefined => { calls++; return flag ? new A() : undefined; };
const s1: A = nextA()!, s2: A = arr[idx++]!;

// 4. Method calls and tagged templates preserve `this`
const inst = new A();
inst.optM = function () { return this.a; };
inst.optTag = function (s) { return `${s[0]}:${this.a}`; };
const m1: string = maybeA!.show(), m2: string = maybeA!.tag`hi`;
const m3: string = inst.optM!(), m4: string = inst.optTag!`hi`;

// 5. `super.m!()` and `super.p!`
class Parent {
  get p(): A | undefined { return flag ? new A() : undefined; }
  m(): string { return "parent"; }
}
class Child extends Parent {
  run(): string {
    const sp: A = super.p!;
    return super.m!() + sp.a;
  }
}
const childRes: string = new Child().run();

// 6. `new a!.C()` and `new C!()`
const ctorMaybe: (typeof A) | undefined = flag ? A : undefined;
const n1: A = new maybeBox!.C(), n2: A = new ctorMaybe!();

// 7. Optional chains: `a?.b!.c` and `a?.b!?.c` must NOT throw when `a` is undefined; `(a?.b)!.c` and `a?.b!` ARE tested
const optHolder: { inner?: { c: string } } | undefined = Math.random() < 0 ? { inner: { c: "v" } } : undefined;
const c1: string | undefined = optHolder?.inner!.c;
const c2: string | undefined = optHolder?.inner!?.c;
const optPresent: { inner?: A } | undefined = flag ? { inner: new A() } : undefined;
const c3: string = (optPresent?.inner)!.a;
const c4: A = optPresent?.inner!;

// 8. Write targets are NOT tested; readable sub-expressions inside writes ARE tested
let slot: A | undefined = undefined;
slot! = new A();
(slot!) = new A();
let num: number | undefined = flag ? 1 : undefined;
if (flag) {
  num! += 1;
  let up: number | undefined = Math.random() < 2 ? 1 : undefined; up!++;
  let down: number | undefined = Math.random() < 2 ? 1 : undefined; ++down!;
}
const tyOf: string = typeof (Math.random() < 0 ? new A() : undefined)!;
const maybeBase: (typeof A) | undefined = flag ? A : undefined;
class ExtMaybe extends maybeBase! {}
const extInst: A = new ExtMaybe();
[slot!] = [new A()];
({ k: slot! } = { k: new A() });
for (slot! of [new A()]) void slot;
const bag: { x?: number } = { x: 1 };
delete bag.x!;
let fromDef: A = new A();
({ k: fromDef = maybeA! } = {} as { k?: A });
maybeBox!.val = 2;
maybeBox!.val += 1;
delete maybeBox!.tmp;

// 9. Definite assignment assertions are declarations, NOT expressions (must stay open!)
let defVar!: A;
const readDef: A = flag ? new A() : defVar;
class DefClass { f!: A; }
const defInst = new DefClass();
const readField: A = defInst.f;

// 10. Class field initializer and parameter default
class WithInit { f: A = maybeA!; }
function withDef(p: A = maybeA!): string { return p.a; }
const initRes: string = new WithInit().f.a + withDef();

// 11. Nested combinations with `as` and generic `given`
const combo1: A = maybeA! as A;
const combo2: A = (maybeA as A | undefined)!;
const combo3: A = get<A | undefined>("a")!;

// 12. Narrowed property stays proved across tested `x!` even after `--write`
const holder: { p: A | undefined } = { p: new A() };
let keptP: A = new A();
if (holder.p !== undefined) {
  const y: A = maybeA!;
  keptP = holder.p;
  void y;
}

// 13. Catching TypeError when nullish reaches `x!`
const onlyUndef: A | undefined = Math.random() < 0 ? new A() : undefined;
let caught = false;
try {
  const z: A = onlyUndef!;
  void z.a;
} catch (e) {
  caught = e instanceof TypeError;
}

// 14. ASI without semicolons
const asiFn = () => 1
maybeA!.show()

console.log(
  t1.a, t2.a, t3, p1.a, p2, stillOpen instanceof B, calls, idx, s1.a, s2.a,
  m1, m2, m3, m4, childRes, n1.a, n2.a, c1, c2, c3, c4.a,
  fromDef.a, readDef instanceof A, readField === undefined, initRes,
  combo1.a, combo2.a, combo3.a, collide.nn, keptP.a, caught, asiFn(), tyOf, extInst.a,
);

// 15. The same where the value is asked for alone, which is tested
const asiAlone = () => 1
maybeA!
void asiAlone;

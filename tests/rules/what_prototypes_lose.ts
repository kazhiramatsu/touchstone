// open: 26:19, 26:35, 27:22, 28:24, 29:69, 30:108, 31:65, 37:25, 38:34, 38:34, 38:59, 50:7, 50:25, 52:24, 55:85, 59:7, 59:100, 59:109, 59:109, 61:102
// What is deleted from a class's prototype its instances find in the class above from then on, or nowhere: a method, a getter,
// a setter, what the library calls, `super`, the prototype's `constructor`. Where the class has declared nothing of the name
// nothing changes. An instance is one of its class all the same.
class A { a = 1; }
class B { b = 2; }
class Base {
  m(): any { return new B(); }
  get g(): any { return new B(); }
  set s(x: any) { told = x; }
  toString(): string { told = this; return "base"; }
  *[Symbol.iterator](): Generator<any> { yield new B(); }
  kept(): Base { return this; }
}
class Sub extends Base {
  override m(): any { return new A(); }
  override get g(): any { return new A(); }
  override set s(x: any) { }
  override toString(): string { return "sub"; }
  override *[Symbol.iterator](): Generator<any> { yield new A(); }
}
class Low extends Sub { override m(): any { return super.m(); } }
let told: any = new A();
const sub = new Sub(), p: any = Sub.prototype;

delete p.m; const m: A = sub.m(), up: A = new Low().m(); console.log(m, up);
delete p["g"]; const g: A = sub.g; console.log(g, sub.s);
sub.s = new B(); const s: A = told; console.log(s);
Reflect.deleteProperty(p, "toString"); console.log(`${sub}`); const text: A = told; console.log(text === sub as any);
{ const none: any = Object.getPrototypeOf(sub); delete none[Symbol.iterator]; for (const x of sub) { const each: A = x; console.log(each); } }
console.log(sub.kept() === sub, sub instanceof Sub, "m" in sub, Sub.prototype.hasOwnProperty("m"));

// by a name that is worked out, by what the library deletes, and where the class above has been given something under the name
class P { } class C extends P { m(): any { return new A(); } n(): any { return new A(); } 0(): any { return new A(); } }
(P.prototype as any).m = (): any => new B();
for (const k of ["m", "none"]) Reflect.deleteProperty(C.prototype, k);
const c: any = new C(), given: A = c.m(), still: A = c.n(); console.log(given, still);
(C.prototype as any).length = 1; Array.prototype.pop.call(C.prototype); console.log(typeof c[0]);

// (what the class has not declared its prototype does not lose, whoever deletes it)
class Has extends Base { override m(): any { return new A(); } }
delete (Has.prototype as any).none; delete (Has.prototype as any)["another"]; Reflect.deleteProperty(Has.prototype, "third"); const has: A = new Has().m(); console.log(has);

// from a class with none above it
class Top { m(): any { return new A(); } n(): Top { return this; } get g(): any { return new A(); } }
const top: Top = new Top();
delete (Top.prototype as any).m; delete (Top.prototype as any).g; delete (Top.prototype as any).none;
let lost: any = new A(), found: any = new A();
if (!("m" in top)) lost = top; if (top.m === undefined) found = top;
const absent: A = lost, undef: A = found; console.log(absent === top as any, undef === top as any, top.g, top.n() === top);
try { top.m(); } catch (e) { console.log(e instanceof TypeError); }
top.g = new B(); const own: A = top.g; console.log(own);

// the `constructor`
delete (Low.prototype as any).constructor; const Made: any = new Low().constructor, made: Low = new Made(); console.log(Made === Sub, made instanceof Low);

// below the library's classes
class Own<K, V> extends Map<K, V> { override get(_k: K): V | undefined { return undefined; } }
const own2 = new Own<string, A>([["a", new B() as any]]); delete (Own.prototype as any).get; const its: A = own2.get("a")!; console.log(its);
class Fault extends Error { override toString(): string { return "own"; } override get name(): string { told = new B(); return "Fault"; } }
told = new A(); delete (Fault.prototype as any).toString; console.log(String(new Fault("x"))); const by: A = told; console.log(by);

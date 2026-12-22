// open: 8:29, 8:63, 8:75, 9:34, 9:95, 12:7, 12:135, 13:7, 13:105, 14:105, 14:147, 16:122, 20:7, 20:30, 20:63, 22:161
// `x instanceof C` calls `C[Symbol.hasInstance]` with x, where C or what it inherits from has one: whatever that answers says
// nothing of x. Who prints an object asks the same of what stands under its `constructor`.
class A { a = 1; }
class B { b = 2; }
let got: any = new A(), who: any = new A(); const b: any = new B();
class C { c = 1; static [Symbol.hasInstance](v: any): any { got = v; who = this; return true; } }
if (b instanceof C) { const c: C = b; console.log(c); } const x: A = got, y: A = who; console.log(x, y === C as any);
class D extends C { } const is = (v: any): D | undefined => (v instanceof D ? v : undefined), d: D | undefined = is(new B()); console.log(d, who === D);
// of an object, given by a getter, by a field, by a definition, by an assignment under a name of the symbol's
const H = Symbol.hasInstance, of = (e: any): any => { got = new A(); void (b instanceof e); return got; };
const o: A = of({ [Symbol.hasInstance]: (v: any) => { got = v; return 0; } }), up: any = Object.create({ [H](v: any) { got = v; } }), p: A = of(up); console.log(o, p);
const q: A = of(class { static get [Symbol.hasInstance](): any { return (v: any) => { got = v; }; } }), r: A = of(class { static [Symbol.hasInstance] = (v: any): any => { got = v; }; }); console.log(q, r);
class E { e = 1; } Object.defineProperty(E, H, { value: (v: any) => { got = v; return true; } }); const s: A = of(E); if (b instanceof E) { const e: E = b; console.log(e, s); }
// (its getter runs too, and what is no function there throws)
let read: any = new A(); try { void (b instanceof { get [H]() { read = new B(); return 1; } } as any); } catch { } const t: A = read; console.log(t);

// what is printed is asked for its constructors
const shown = (v: any): any => { got = new A(); console.log(v); return got; };
const u: A = shown(new C()), v: A = shown([{ in: new D() }]), w: A = shown(new Map([[1, new C()]])); console.log(typeof u, typeof v, typeof w);
// (a prototype is asked for as well, where nobody has said yes for the object and it inherits from nothing)
class Lone { static [Symbol.hasInstance](v: any): any { if (v === Lone.prototype) got = v; return false; } } Object.setPrototypeOf(Lone.prototype, null); const z: Lone = shown(new Lone()); console.log(typeof z, z === Lone.prototype);
// a class without one is as it was, but for what it says of its instances: that is not taken from it here
class F { f = 1; } const f: any = new F(); if (f instanceof F) { const same: F = f; console.log(same, (F as any)[H] === (A as any)[H]); }

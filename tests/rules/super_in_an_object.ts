// open: 12:39, 12:66, 12:233, 12:247, 12:261, 13:145, 13:159, 14:145, 14:157, 15:139, 15:153, 16:87, 16:107, 18:164, 18:184, 19:114, 20:126, 23:121, 23:232, 23:246, 24:3, 24:13, 24:115, 24:207, 25:13, 25:58, 27:13, 27:58, 27:150, 27:167
// `super.k` is what the home of the method inherits from has under the name, read and called for `this`, whose own prototype is
// not asked: the home is the object of the literal that the method stands in, or the class's prototype, and what it inherits from
// is what the program has made its prototype, or what all objects have.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : typeof x === "object" ? "o" : typeof x === "string" ? x : "."; };

// of an object: a field, a method, a getter and one that is called, each for `this`
{ const o: any = { __proto__: { k: b, m(): any { return this; }, get g(): any { return (this as any).own; } }, own: b, k: a, f(): any { return super.k; }, n(): any { return super.m(); }, h(): any { return super.g; } } as any; const x: A = o.f(), y: A = o.n(), z: A = o.h(); see(x); see(y); see(z); }
{ const home: any = { m(): any { return super.k; } }, o: any = { m: home.m, __proto__: { k: a } }; Object.setPrototypeOf(home, { k: b }); const x: A = o.m(), y: A = home.m(); see(x); see(y); }
{ const o: any = { get g(): any { return super.k; }, set s(v: any) { (this as any).got = super.k ?? v; }, __proto__: { k: b } }; o.s = a; const x: A = o.g, y: A = o.got; see(x); see(y); }
{ const o: any = { __proto__: { k: b }, m(): any { const f = (): any => super.k; return f(); }, n(x: any = super.k): any { return x; } }, x: A = o.m(), y: A = o.n(); see(x); see(y); }
{ const make = (k: any): any => ({ __proto__: { k }, m(): any { return super.k; } }), x: A = make(a).m(), y: A = make(b).m(); see(x); see(y); }
// what all objects have, and what none has
{ const o: any = { toString(): string { return "t" + typeof super.toString(); }, valueOf(): any { return super.valueOf(); }, none(): any { return super.none; } }, x: A = o.valueOf(), y: A = o.none(); out += `${o}`; see(x); see(y); }
{ const o: any = { toString(): any { return super.toString(); }, __proto__: { toString(): any { return b; } } }, x: A = o.toString(); see(x); }
{ const o: any = { __proto__: null, m(): any { return super.k; } }; let x: any = "threw"; try { x = o.m(); } catch { } const y: A = x; see(y); }
{ const o: any = { m(): any { return typeof super.constructor; }, n(): any { return super.hasOwnProperty; } }; out += o.m() + typeof o.n(); }
// of a class, where the program has given its prototype another one
{ class C { m(): any { return super.toString; } k(): any { return (super.valueOf as any)(); } } const c: any = new C(), x: A = c.k(); see(x); Object.setPrototypeOf(C.prototype, { valueOf(): any { return b; }, toString: b }); const y: A = c.k(), z: A = c.m(); see(y); see(z); }
{ class P { m(): any { return a; } } class C extends P { m(): any { return super.m(); } } const c: any = new C(), x: A = c.m(); see(x); Object.setPrototypeOf(C.prototype, { m(): any { return b; } }); const y: A = c.m(); see(y); }
{ class P { m(): any { return a; } } class C extends P { m(): any { return super.m(); } } const o: any = Object.create(C.prototype), x: A = o.m(); see(x); }
// (the home stays, whatever has the method, and whatever that inherits from)
{ class P { m(): any { return a; } } class C extends P { m(): any { return super.m(); } } const o: any = { __proto__: { m(): any { return b; } }, m: C.prototype.m }, x: A = o.m(); see(x); }
console.log(out);

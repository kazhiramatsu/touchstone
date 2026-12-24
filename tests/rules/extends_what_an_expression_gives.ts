// open: 11:30, 12:30, 12:42, 12:57, 12:90, 14:82, 15:95, 16:94, 17:54, 18:134, 21:56, 21:71, 23:184, 25:140, 26:106, 28:112, 29:79, 29:163, 31:37, 32:194, 34:114, 37:51, 37:68
// A class may extend whatever an expression gives. Where that is ever one class, it is known as well as if it had been named.
class A { a: string = "a"; }
class B { b: string = "b"; }
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : x === undefined ? "." : "o"; };
type Making = new (...given: any[]) => any;
// a mixin: what it adds, and what comes from the class above by `super(...)`, `super.m()` and in fields
{ class P1 { p: any; constructor(p: any) { this.p = p; } up(): any { return this.p; } }
  const mix = (C: Making) => class K1 extends C { k: any = new B(); up(): any { return super.up(); } own(): K1 { return this; } };
  class C1 extends mix(P1) { c: P1 = this as any; }
  const c = new C1(new B()), x: A = c.p, y: A = c.up(), z: A = c.k, same: P1 = c as any, no: A = c.own(); see(x); see(y); see(z); see(same); see(no); }
// a variable, a parameter, a function's result, a comma
{ const Alias: any = A; class C2 extends Alias { } const x: A = new C2() as any, y: B = new C2() as any; see(x); see(y); }
{ function make(C: any): any { return class C3 extends C { }; } const x: A = new (make(A))(), y: B = new (make(A))(); see(x); see(y); }
{ function pick(): typeof A { return A; } class C4 extends pick() { } const x: A = new C4(), y: B = new C4() as any; see(x); see(y); }
{ class C5 extends (0, A) { } const x: A = new C5(), y: B = new C5() as any; see(x); see(y); }
{ const one = (C: Making): Making => C; class C6 extends one(A) { } class D6 extends C6 { d = 1; } const x: C6 = new D6(), y: A = x, z: B = x as any; see(x); see(y); see(z); }
// one mixin on another, each of its own
{ const one = (C: Making) => class extends C { m1(): any { return new B(); } }, two = (C: Making) => class extends C { m2(): any { return this.m1(); } };
  class C8 extends two(one(A)) { } const c = new C8(), x: A = c.m1(), y: A = c.m2(), z: A = c as any; see(x); see(y); see(z); }
// tests that ask for the class above, and for one below
{ class Q9 { q = 1; } const mix = (C: Making) => class extends C { }; class C9 extends mix(Q9) { } const c: any = Math.random() < 2 ? new C9() : new A(); if (c instanceof Q9) { const x: A = c; see(x); } else { const x: A = c; see(x); } }
// a class of the library's
{ const mix = (C: any): any => class extends C { extra: any = new B(); }; class E10 extends mix(Error) { } const e: any = new E10("text"), x: A = e.extra, y: Error = e; see(x); out += y.message; }
{ const Base: any = Map; class M11 extends Base { } const m: any = new M11(); m.set("k", new B()); const x: A = m.get("k"); see(x); }
// what the class above has itself, and what its constructor returns
{ class P12 { static s: any = new B(); } const get = (): any => P12; const C12: any = class extends get() { }, x: A = C12.s; see(x); }
{ class P13 { constructor(o: any) { return o; } } const get = (): any => P13; class C13 extends get() { f: any = new B(); } const o: any = { }; new C13(o); const x: A = o.f; see(x); }
// an accessor above, and a property that every instance has
{ class P14 { set s(v: any) { const x: A = v; see(x); } } const get = (): any => P14; class C14 extends get() { go(): void { super.s = new B(); (this as any).s = new B(); } } new C14().go(); }
{ class P15 { h: any; constructor() { this.look(); } look(): void { } } const get = (): any => P15; class C15 extends get() { g: any = new A(); look(): void { if (this.g === undefined) { const x: A = this as any; see(x); } } } new C15(); }
// what a function gives where its end may be reached (and where it may not no undefined comes from there: that nothing can extend)
{ const may = (n: number): any => { if (n > 1) return "x"; }; const o: any = { undefined: new B(), x: new A() }, x: A = o[may(0)]; see(x); }
// (a private name there is one of the classes outside)
{ class Out { #y: any = A; static of(o: any): any { class In extends (o.#y) { #y: any = new B(); static of2(p: any): any { return p.#y; } } return [new In(), In]; } }
  const [i, I] = Out.of(new Out()) as [any, any], x: A = I.of2(i), y: A = i; see(x); see(y); }
console.log(out);
// in part: 10:16, 18:15, 18:16, 20:16, 20:88, 23:36

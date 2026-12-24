// open: 8:64, 9:159, 10:38, 10:131, 11:71, 11:155, 12:88, 15:16, 15:41, 15:89, 16:118, 16:125, 18:155, 19:50, 19:132, 19:165, 20:94, 20:138, 21:167, 22:112
// `o.#x` and `#x in o` mean the nearest class around them that declares the name, whatever the type of `o` says, or does not.
class A { a: string = "a"; }
class B { b: string = "b"; }
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : x === undefined ? "." : "o"; };
// what an `any` has there, and gets there
{ class C1 { #x: any = new B(); static of(o: any): any { const x: A = o.#x; see(x); return o.#x; } } const y: B = C1.of(new C1()); see(y); }
{ class C2 { #x: any = new A(); static put(o: any, x: any): void { o.#x = x; } get(): any { return this.#x; } } const c = new C2(); C2.put(c, new B()); const x: A = c.get(); see(x); }
{ class C3 { #m(q: any): any { const x: A = q; see(x); return new B(); } static of(o: any): any { return o.#m(new B()); } } const x: A = C3.of(new C3()); see(x); }
{ class C4 { get #g(): any { return new B(); } set #g(v: any) { const x: A = v; see(x); } static of(o: any): any { o.#g = new B(); return o.#g; } } const x: A = C4.of(new C4()); see(x); }
{ class C5 { static #s: any = new B(); static of(o: any): any { return o.#s; } } const x: A = C5.of(C5); see(x); }
// two classes with one name, one in the other: the inner one's, also where the object is of the outer
{ class Out { #x: any = new B(); static in = class In { #x: any = new A(); static of(o: any): any { return o.#x; } }; static of(o: any): any { return o.#x; } }
  const x: A = Out.in.of(new Out.in()), y: A = Out.of(new Out()); see(x); see(y); try { Out.in.of(new Out()); } catch { out += "!"; } }
{ class Out { #z: any = new B(); static in = class { #x: any = 1; static of(o: any): any { return o.#z; } }; } const x: A = Out.in.of(new Out()); see(x); }
// asked by `in`
{ class C7 { #x: any = 1; static is(o: any): boolean { return #x in o; } static of(o: any): void { if (#x in o) { const x: C7 = o; see(x); } else { const x: A = o; see(x); } } } C7.of(new C7()); C7.of(new B()); C7.is(new A()); }
{ class P8 { constructor(o: any) { return o; } } class C8 extends P8 { #x: any = 1; static of(o: any): void { if (#x in o) { const x: A = o; see(x); } else { const x: A = o; see(x); } } } const o = new B(), q = { }, f = (): void => { }; C8.of(o); C8.of(q); C8.of(f); new C8(o); new C8(q); new C8(f); C8.of(o); C8.of(q); C8.of(f); }
{ class C9 { static #s: any = 1; #x: any = 1; static of(o: any): void { if (#s in o) { const x: A = o; see(x); } if (!(#x in o)) { const x: A = o; see(x); } } } C9.of(C9); C9.of(new C9()); }
{ const make = (): any => class C10 { #x: any = 1; static is(o: any): boolean { return #x in o; } }; const K = make(), L = make(), k = new K(); if (!L.is(k)) { const x: A = k; see(x); } }
{ const make = (): any => class C11 { #x: any = 1; static of(o: any): void { if (#x in o) see(o); else { const x: A = o; see(x); } } }; const K = make(), L = make(); L.of(new K()); }
console.log(out);

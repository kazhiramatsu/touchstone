// open: 8:69
// `for (const k in o)` also gives the names of what `o` inherits.
class A { a = 1; }
class B { b = 1; }
const show = (x: unknown): void => { console.log(typeof x); };
class P {}
(P.prototype as any).up = new B();
{ const o: any = new P(); o.p = new A(); for (const k in o) { const v: A = o[k]; show(v); } }

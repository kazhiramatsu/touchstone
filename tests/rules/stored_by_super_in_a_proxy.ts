// open: 4:11, 10:21, 12:1, 12:1, 12:1, 13:6, 14:6, 15:6
// `super.k = v` with a proxy for `this` asks its handler, and what is told it there is no more than what is stored.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), right: any = new A();
let told: any = right, made: any = right;

class P { }
class C extends P { put(): void { super.x = there; } }
const target: any = { }, p: any = new Proxy(target, { defineProperty(t: any, k: any, d: any): boolean { told = d.value; made = t; t[k] = d.value; return true; } });
C.prototype.put.call(p);
used(told);
used(target.x);
used(made);

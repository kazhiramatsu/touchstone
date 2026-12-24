// open: 6:11, 7:11, 9:12, 10:26, 11:12, 12:18, 12:45, 13:12, 14:62, 15:12, 16:40, 17:12, 18:57, 19:12, 20:65, 21:12, 22:78
// Nor does the program have to hand it over in a call: it may stand on a thing from outside, and a function may give it, throw it or
// wait for it. (The last class stays as it is.)
// @ts-ignore
import { sink, calls, all } from "data:text/javascript,const put = (p, b) => { p.m = () => b; }; export const sink = (b) => new Proxy({}, { set(t, k, v) { put(v, b); return true; }, defineProperty(t, k, d) { put(d.value, b); return true; } }), calls = (f, b) => { try { const x = f(); if (x) x.then ? x.then((y) => put(y, b)) : put(x, b); } catch (e) { put(e, b); } }, all = (xs, b) => { for (const x of xs) put(x, b); };";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { void v; }, there: any = new B(), o: any = sink(there);
class C0 { m(): any { return new A(); } }
o.k = C0.prototype; used(new C0().m());
class C1 { m(): any { return new A(); } }
Object.assign(o, { k: C1.prototype }); used(new C1().m());
class C2 { m(): any { return new A(); } }
Object.defineProperty(o, "k", { value: C2.prototype }); used(new C2().m());
class C3 { m(): any { return new A(); } }
calls(() => C3.prototype, there); used(new C3().m());
class C4 { m(): any { return new A(); } }
calls((): void => { throw C4.prototype; }, there); used(new C4().m());
class C5 { m(): any { return new A(); } }
all((function* (): any { yield C5.prototype; })(), there); used(new C5().m());
class C6 { m(): any { return new A(); } }
calls(async (): Promise<any> => C6.prototype, there); await 1; await 1; used(new C6().m());
class C7 { m(): any { return new A(); } }
used(new C7().m());

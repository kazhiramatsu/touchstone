// open: 10:47
// (and that asks for its length, which is made a number)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h = new H(), n: any = { length: { valueOf(): any { h.p = new B(); return 0; } } }, none: any[] = [];
const asked: any = new Proxy({}, { get(t: any, k: any): any { if (typeof k === "symbol") n[k] = true; return t[k]; } });
none.concat(asked);
if (h.p === undefined) { none.concat(n); used(h.p); }

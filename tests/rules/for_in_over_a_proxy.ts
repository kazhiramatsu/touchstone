// open: 8:56, 9:54, 9:91, 10:56, 12:40
// To go through the names of an object asks a proxy for what it has and inherits, on the way up as well.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h0 = new H(), x0: any = new Proxy({}, { getPrototypeOf() { h0.p = new B(); return null; } });
if (h0.p === undefined) { for (const k in x0) { } used(h0.p); }
const h1 = new H(), x1: any = { __proto__: new Proxy({ a: 1 }, { getOwnPropertyDescriptor(t, k) { h1.p = new B(); return Reflect.getOwnPropertyDescriptor(t, k); } }) };
if (h1.p === undefined) { for (const k in x1) { } used(h1.p); }
const h2 = new H(), x2: any = new Proxy({}, { getPrototypeOf() { h2.p = new B(); return null; } }), goes = (): void => { for (const k in x2) { } };
if (h2.p === undefined) { goes(); used(h2.p); }
// in part: 9:66

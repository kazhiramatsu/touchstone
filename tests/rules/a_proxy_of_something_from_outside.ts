// open: 8:149, 9:136, 10:163, 11:166
// The traps of a proxy are the program's functions, and run though the program has handed nothing of its own to anybody.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const there: any = new Function("return {};")();
const h0 = new H(), p0: any = new Proxy(new Intl.NumberFormat("en"), { get() { h0.p = new B(); return 1; } }); if (h0.p === undefined) { p0.a; used(h0.p); }
const h1 = new H(), p1: any = new Proxy(there, { has() { h1.p = new B(); return false; } }); if (h1.p === undefined) { "a" in p1; used(h1.p); }
const h2 = new H(), p2: any = new Proxy(new Proxy(there, {}), { deleteProperty() { h2.p = new B(); return true; } }); if (h2.p === undefined) { delete p2.a; used(h2.p); }
const h3 = new H(), p3: any = new Proxy(there, { set() { h3.p = new B(); return true; } }), sets = (): void => { p3.a = 1; }; if (h3.p === undefined) { sets(); used(h3.p); }
// what asks no proxy for anything runs none
const h4 = new H(), p4: any = new Proxy(there, { get() { h4.p = new B(); return 1; } }), none = (v: any): void => { };
if (h4.p === undefined) { typeof p4; none(p4); used(h4.p); }
p4.a;

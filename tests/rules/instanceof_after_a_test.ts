// open: 8:107, 9:110
// `instanceof` asks the class whether the thing is one of its own, and a class from outside may do anything for that.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const x: any = new Function("let f; return { keep(g) { f = g; }, C: class { static [Symbol.hasInstance]() { if (f) f(); return true; } } };")(), C: any = x.C;
const h0 = new H(); x.keep(() => { h0.p = new B(); }); if (h0.p === undefined) { ({ }) instanceof C; used(h0.p); } x.keep(undefined);
const h1 = new H(); x.keep(() => { h1.p = new B(); }); if (h1.p === undefined && 1 as any instanceof C) used(h1.p); x.keep(undefined);

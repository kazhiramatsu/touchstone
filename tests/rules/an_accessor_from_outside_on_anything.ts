// open: 4:11, 9:87, 10:11, 10:103, 11:88, 12:127, 13:150, 14:144, 15:169, 16:55
// Whatever kind of thing it is that code from outside has got hold of, an accessor may stand there: an array of numbers, a prototype, a
// function, and a class, which has it from the one above.
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: undefined): void } = (v: any): void => { };
const x: any = new Function(`let f; const go = () => { if (f) f(); return 1; }; return { keep(g) { f = g; }, on(o, k) { Object.defineProperty(o, k, { get: go, set: go, configurable: true, enumerable: true }); } };`)();
const twice: any = new Function("o", "k", "b", "let n = 0; Object.defineProperty(o, k, { configurable: true, enumerable: true, get() { return n++ ? b : undefined; } });");
const u: any = new Uint8Array(2); twice(u, "p", new B()); if (u.p === undefined) used(u.p);
class P { a = 1; } const pp: any = P.prototype; twice(pp, "q", new B()); if (pp.q === undefined) used(pp.q);
const f0: any = (): void => { }; twice(f0, "p", new B()); if (f0.p === undefined) used(f0.p);
class Above { } class Below extends Above { } twice(Above, "p", new B()); const bb: any = Below; if (bb.p === undefined) used(bb.p);
const v: any = new Uint8Array(2); x.on(v, "now"); const h0 = new H(); x.keep(() => { h0.p = new B(); }); try { if (h0.p === undefined) { v.now; used(h0.p); } } catch { } x.keep(undefined);
const w: any = P.prototype; x.on(w, "now"); const h1 = new H(); x.keep(() => { h1.p = new B(); }); try { if (h1.p === undefined) { w.now; used(h1.p); } } catch { } x.keep(undefined);
class Up { } class Lo extends Up { } x.on(Up, "now"); const lo: any = Lo, h2 = new H(); x.keep(() => { h2.p = new B(); }); try { if (h2.p === undefined) { lo.now; used(h2.p); } } catch { } x.keep(undefined);
const i0: any = new P(); if (i0.q === undefined) used(i0.q);

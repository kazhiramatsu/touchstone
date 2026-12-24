// open: 5:11, 12:7, 16:100, 17:104, 18:99, 19:103, 20:112, 21:102, 22:105, 23:111, 24:116, 25:112, 26:103, 27:107, 28:121, 29:105, 30:112, 31:111, 32:107, 33:103, 34:107, 35:108, 36:100, 36:113, 38:89, 39:62, 40:94, 41:81, 42:100
// Code from outside may put an accessor on what it has got hold of. It gives something else each time that it is asked, and it may run
// between a test of another property and the read behind that.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const x: any = new Function(`let f; const go = () => { if (f) f(); return 1; };
return { keep(g) { f = g; }, run: go, get now() { return go(); }, set now(v) { go(); }, toString() { go(); return "x"; }, valueOf() { return go(); }, get then() { go(); return undefined; }, get [0]() { return go(); }, set [0](v) { go(); },
 *[Symbol.iterator]() { yield go(); }, C: class { static [Symbol.hasInstance]() { go(); return true; } }, toJSON() { go(); return 1; },
 on(o, k) { Object.defineProperty(o, k, { get: go, set: go, configurable: true, enumerable: true }); } };`)();
const k: string = ["now", "a"][Number(0)]!, none: any = { };
const twice: any = new Function("o", "k", "b", "let n = 0; Object.defineProperty(o, k, { configurable: true, enumerable: true, get() { return n++ ? b : undefined; } });");
class Mine { now: any = 1; } class Above { static p: any = undefined; } class Below extends Above { }
const o: any = { now: 1 }, c = new Mine(), xs: any[] = [1, 2]; x.on(o, "now"); x.on(c, "now"); x.on(xs, 0);
const h0 = new H(); x.keep(() => { h0.p = new B(); }); try { if (h0.p === undefined) { o.now; used(h0.p); } } catch { } x.keep(undefined);
const h1 = new H(); x.keep(() => { h1.p = new B(); }); try { if (h1.p === undefined) { o.now = 1; used(h1.p); } } catch { } x.keep(undefined);
const h2 = new H(); x.keep(() => { h2.p = new B(); }); try { if (h2.p === undefined) { o[k]; used(h2.p); } } catch { } x.keep(undefined);
const h3 = new H(); x.keep(() => { h3.p = new B(); }); try { if (h3.p === undefined) { o[k] = 1; used(h3.p); } } catch { } x.keep(undefined);
const h4 = new H(); x.keep(() => { h4.p = new B(); }); try { if (h4.p === undefined) { const { now } = o; used(h4.p); } } catch { } x.keep(undefined);
const h5 = new H(); x.keep(() => { h5.p = new B(); }); try { if (h5.p === undefined) { o.now++; used(h5.p); } } catch { } x.keep(undefined);
const h6 = new H(); x.keep(() => { h6.p = new B(); }); try { if (h6.p === undefined) { ({ ...o }); used(h6.p); } } catch { } x.keep(undefined);
const h7 = new H(); x.keep(() => { h7.p = new B(); }); try { if (h7.p === undefined) { Object.values(o); used(h7.p); } } catch { } x.keep(undefined);
const h8 = new H(); x.keep(() => { h8.p = new B(); }); try { if (h8.p === undefined) { Object.assign({ }, o); used(h8.p); } } catch { } x.keep(undefined);
const h9 = new H(); x.keep(() => { h9.p = new B(); }); try { if (h9.p === undefined) { JSON.stringify(o); used(h9.p); } } catch { } x.keep(undefined);
const h10 = new H(); x.keep(() => { h10.p = new B(); }); try { if (h10.p === undefined) { xs[0]; used(h10.p); } } catch { } x.keep(undefined);
const h11 = new H(); x.keep(() => { h11.p = new B(); }); try { if (h11.p === undefined) { xs[0] = 1; used(h11.p); } } catch { } x.keep(undefined);
const h12 = new H(); x.keep(() => { h12.p = new B(); }); try { if (h12.p === undefined) { for (const y of xs) { }; used(h12.p); } } catch { } x.keep(undefined);
const h13 = new H(); x.keep(() => { h13.p = new B(); }); try { if (h13.p === undefined) { [...xs]; used(h13.p); } } catch { } x.keep(undefined);
const h14 = new H(); x.keep(() => { h14.p = new B(); }); try { if (h14.p === undefined) { const [y] = xs; used(h14.p); } } catch { } x.keep(undefined);
const h15 = new H(); x.keep(() => { h15.p = new B(); }); try { if (h15.p === undefined) { xs.indexOf(1); used(h15.p); } } catch { } x.keep(undefined);
const h16 = new H(); x.keep(() => { h16.p = new B(); }); try { if (h16.p === undefined) { xs.join(); used(h16.p); } } catch { } x.keep(undefined);
const h17 = new H(); x.keep(() => { h17.p = new B(); }); try { if (h17.p === undefined) { c.now; used(h17.p); } } catch { } x.keep(undefined);
const h18 = new H(); x.keep(() => { h18.p = new B(); }); try { if (h18.p === undefined) { c.now = 1; used(h18.p); } } catch { } x.keep(undefined);
const h19 = new H(); x.keep(() => { h19.p = new B(); }); try { if (h19.p === undefined) { xs.slice(); used(h19.p); } } catch { } x.keep(undefined);
const h20 = new H(); x.keep(() => { h20.p = new B(); }); try { if (h20.p === undefined) { Math.max(...xs); used(h20.p); } } catch { } x.keep(undefined);
// the property itself
const a0: any = { p: undefined }; twice(a0, "p", new B()); if (a0.p === undefined) used(a0.p);
const a1 = new H(); twice(a1, "p", new B()); if (!a1.p) used(a1.p);
const a2: any[] = [undefined]; twice(a2, 0, new B()); if (typeof a2[0] === "undefined") used(a2[0]);
twice(Above, "p", new B()); const below: any = Below; if (below.p == null) used(below.p);
const a4: any = { q: { p: undefined } }; twice(a4.q, "p", new B()); if (a4.q.p === undefined) used(a4.q.p);
// what nobody else has got has none
const a5 = new H(); if (a5.p === undefined) used(a5.p);

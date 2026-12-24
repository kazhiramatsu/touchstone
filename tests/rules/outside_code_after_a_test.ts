// open: 12:7, 13:100, 14:104, 15:99, 16:103, 17:99, 18:103, 19:101, 20:100, 21:101, 22:100, 23:100, 24:120, 25:104, 26:111, 27:123, 28:115, 29:104, 30:105, 31:108, 32:109, 33:110, 34:108, 35:116, 36:119, 37:105, 37:114, 38:117, 39:119, 40:122, 41:107, 42:100, 42:109, 43:108, 44:111, 45:105, 46:116, 47:100, 47:109, 48:105, 49:111, 50:127, 53:99, 54:94, 55:115, 57:98
// What a test has said of a property holds until something has been stored there. Code from outside may do that wherever something of
// its own is asked for anything: in a getter, a setter, `toString`, an iterator; and in what the library does with such a thing.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const x: any = new Function(`let f; const go = () => { if (f) f(); return 1; };
return { keep(g) { f = g; }, run: go, get now() { return go(); }, set now(v) { go(); }, toString() { go(); return "x"; }, valueOf() { return go(); }, get then() { go(); return undefined; }, get [0]() { return go(); }, set [0](v) { go(); },
 *[Symbol.iterator]() { yield go(); }, C: class { static [Symbol.hasInstance]() { go(); return true; } }, toJSON() { go(); return 1; },
 on(o, k) { Object.defineProperty(o, k, { get: go, set: go, configurable: true, enumerable: true }); } };`)();
const k: string = ["now", "a"][Number(0)]!, none: any = { };
const h0 = new H(); x.keep(() => { h0.p = new B(); }); try { if (h0.p === undefined) { x.now; used(h0.p); } } catch { } x.keep(undefined);
const h1 = new H(); x.keep(() => { h1.p = new B(); }); try { if (h1.p === undefined) { x.now = 1; used(h1.p); } } catch { } x.keep(undefined);
const h2 = new H(); x.keep(() => { h2.p = new B(); }); try { if (h2.p === undefined) { x[k]; used(h2.p); } } catch { } x.keep(undefined);
const h3 = new H(); x.keep(() => { h3.p = new B(); }); try { if (h3.p === undefined) { x[k] = 1; used(h3.p); } } catch { } x.keep(undefined);
const h4 = new H(); x.keep(() => { h4.p = new B(); }); try { if (h4.p === undefined) { x[0]; used(h4.p); } } catch { } x.keep(undefined);
const h5 = new H(); x.keep(() => { h5.p = new B(); }); try { if (h5.p === undefined) { x[0] = 1; used(h5.p); } } catch { } x.keep(undefined);
const h6 = new H(); x.keep(() => { h6.p = new B(); }); try { if (h6.p === undefined) { `${x}`; used(h6.p); } } catch { } x.keep(undefined);
const h7 = new H(); x.keep(() => { h7.p = new B(); }); try { if (h7.p === undefined) { x + 1; used(h7.p); } } catch { } x.keep(undefined);
const h8 = new H(); x.keep(() => { h8.p = new B(); }); try { if (h8.p === undefined) { x == 1; used(h8.p); } } catch { } x.keep(undefined);
const h9 = new H(); x.keep(() => { h9.p = new B(); }); try { if (h9.p === undefined) { x < 1; used(h9.p); } } catch { } x.keep(undefined);
const h10 = new H(); x.keep(() => { h10.p = new B(); }); try { if (h10.p === undefined) { -x; used(h10.p); } } catch { } x.keep(undefined);
const h11 = new H(); x.keep(() => { h11.p = new B(); }); try { if (h11.p === undefined) { for (const y of x) { }; used(h11.p); } } catch { } x.keep(undefined);
const h12 = new H(); x.keep(() => { h12.p = new B(); }); try { if (h12.p === undefined) { [...x]; used(h12.p); } } catch { } x.keep(undefined);
const h13 = new H(); x.keep(() => { h13.p = new B(); }); try { if (h13.p === undefined) { const [y] = x; used(h13.p); } } catch { } x.keep(undefined);
const h14 = new H(); x.keep(() => { h14.p = new B(); }); try { if (h14.p === undefined) { (1 as any) instanceof x.C; used(h14.p); } } catch { } x.keep(undefined);
const h15 = new H(); x.keep(() => { h15.p = new B(); }); try { if (h15.p === undefined) { const { now } = x; used(h15.p); } } catch { } x.keep(undefined);
const h16 = new H(); x.keep(() => { h16.p = new B(); }); try { if (h16.p === undefined) { x?.now; used(h16.p); } } catch { } x.keep(undefined);
const h17 = new H(); x.keep(() => { h17.p = new B(); }); try { if (h17.p === undefined) { x.now++; used(h17.p); } } catch { } x.keep(undefined);
const h18 = new H(); x.keep(() => { h18.p = new B(); }); try { if (h18.p === undefined) { x.now += 1; used(h18.p); } } catch { } x.keep(undefined);
const h19 = new H(); x.keep(() => { h19.p = new B(); }); try { if (h19.p === undefined) { x.now ??= 1; used(h19.p); } } catch { } x.keep(undefined);
const h20 = new H(); x.keep(() => { h20.p = new B(); }); try { if (h20.p === undefined) { typeof x.now; used(h20.p); } } catch { } x.keep(undefined);
const h21 = new H(); x.keep(() => { h21.p = new B(); }); try { if (h21.p === undefined) { ({ ...x }); used(h21.p); } } catch { } x.keep(undefined);
const h22 = new H(); x.keep(() => { h22.p = new B(); }); try { if (h22.p === undefined) { const { ...r } = x; used(h22.p); } } catch { } x.keep(undefined);
const h23 = new H(); x.keep(() => { h23.p = new B(); }); try { if (h23.p === undefined) { Object.assign({ }, x); used(h23.p); } } catch { } x.keep(undefined);
const h24 = new H(); x.keep(() => { h24.p = new B(); }); try { if (h24.p === undefined) { Object.values(x); used(h24.p); } } catch { } x.keep(undefined);
const h25 = new H(); x.keep(() => { h25.p = new B(); }); try { if (h25.p === undefined) { JSON.stringify([x]); used(h25.p); } } catch { } x.keep(undefined);
const h26 = new H(); x.keep(() => { h26.p = new B(); }); try { if (h26.p === undefined) { Reflect.get(x, "now"); used(h26.p); } } catch { } x.keep(undefined);
const h27 = new H(); x.keep(() => { h27.p = new B(); }); try { if (h27.p === undefined) { Reflect.set(x, "now", 1); used(h27.p); } } catch { } x.keep(undefined);
const h28 = new H(); x.keep(() => { h28.p = new B(); }); try { if (h28.p === undefined) { String(x); used(h28.p); } } catch { } x.keep(undefined);
const h29 = new H(); x.keep(() => { h29.p = new B(); }); try { if (h29.p === undefined) { Math.max(x); used(h29.p); } } catch { } x.keep(undefined);
const h30 = new H(); x.keep(() => { h30.p = new B(); }); try { if (h30.p === undefined) { [x].join(); used(h30.p); } } catch { } x.keep(undefined);
const h31 = new H(); x.keep(() => { h31.p = new B(); }); try { if (h31.p === undefined) { Array.from(x); used(h31.p); } } catch { } x.keep(undefined);
const h32 = new H(); x.keep(() => { h32.p = new B(); }); try { if (h32.p === undefined) { none[x]; used(h32.p); } } catch { } x.keep(undefined);
const h33 = new H(); x.keep(() => { h33.p = new B(); }); try { if (h33.p === undefined) { Promise.resolve(x); used(h33.p); } } catch { } x.keep(undefined);
const h34 = new H(); x.keep(() => { h34.p = new B(); }); try { if (h34.p === undefined) { new Date(x); used(h34.p); } } catch { } x.keep(undefined);
const h35 = new H(); x.keep(() => { h35.p = new B(); }); try { if (h35.p === undefined) { x.run(); used(h35.p); } } catch { } x.keep(undefined);
const h36 = new H(); x.keep(() => { h36.p = new B(); }); try { if (h36.p === undefined) { x.run.call(1); used(h36.p); } } catch { } x.keep(undefined);
const h37 = new H(); x.keep(() => { h37.p = new B(); }); try { if (h37.p === undefined) { class L { static q = x.now; }; used(h37.p); } } catch { } x.keep(undefined);
// (in a function of the program's, and in the test itself)
const asks = (): void => { const { now } = x; }, asksThen = (): void => { asks(); };
const i0 = new H(); x.keep(() => { i0.p = new B(); }); if (i0.p === undefined) { asksThen(); used(i0.p); } x.keep(undefined);
const i1 = new H(); x.keep(() => { i1.p = new B(); }); if (i1.p === undefined && x.now) used(i1.p); x.keep(undefined);
const i2 = new H(); x.keep(() => { i2.p = new B(); }); if (i2.p === undefined) for (let i = 0; i < 2; i++) { used(i2.p); x.now; } x.keep(undefined);
const own: any = { now: 1 }, asksTwo = (): void => { own.now; x.now; };
const i3 = new H(); x.keep(() => { i3.p = new B(); }); if (i3.p === undefined) { asksTwo(); used(i3.p); } x.keep(undefined);
// what is asked for nothing changes nothing, nor does a thing of the program's own that nobody else has got
const j = new H(); x.keep(() => { j.p = new B(); });
if (j.p === undefined) { own.now; own.now = 2; `${own.now}`; typeof x; x === own; !x; const other = x; used(j.p); }
x.now; console.log(j.p);

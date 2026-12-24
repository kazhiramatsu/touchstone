// open: 4:11, 10:7, 11:103, 12:107, 13:108, 14:110, 15:114, 16:114, 17:124, 18:121, 19:121, 20:139, 21:146, 22:133, 23:125, 24:121, 25:125, 26:113, 27:121, 28:109, 29:107, 30:111, 31:108, 32:122, 33:114, 34:96, 34:131, 35:132, 36:120, 37:133, 38:128, 39:96, 39:96, 39:136, 40:109, 41:124, 42:129, 42:138, 43:117
// A trap runs wherever the proxy is asked for something, and may store something in a property of which a test has said something.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
let does: () => void = () => { };
const go = (): any => { const f = does; f(); return undefined; };
const x: any = new Proxy<any>({ a: 1 }, { get(t, k) { go(); return Reflect.get(t, k); }, set() { go(); return true; }, has() { go(); return true; }, deleteProperty() { go(); return true; }, ownKeys(t) { go(); return Reflect.ownKeys(t); }, getPrototypeOf() { go(); return null; }, getOwnPropertyDescriptor(t, k) { go(); return Reflect.getOwnPropertyDescriptor(t, k); }, defineProperty() { go(); return true; }, setPrototypeOf() { go(); return true; }, isExtensible(t) { go(); return Reflect.isExtensible(t); }, preventExtensions() { go(); return false; } });
const k: string = ["now", "a"][Number(1)]!;
const h0 = new H(); does = (): void => { h0.p = new B(); }; try { if (h0.p === undefined) { x.a; used(h0.p); } } catch { } does = (): void => { };
const h1 = new H(); does = (): void => { h1.p = new B(); }; try { if (h1.p === undefined) { x.a = 1; used(h1.p); } } catch { } does = (): void => { };
const h2 = new H(); does = (): void => { h2.p = new B(); }; try { if (h2.p === undefined) { "a" in x; used(h2.p); } } catch { } does = (): void => { };
const h3 = new H(); does = (): void => { h3.p = new B(); }; try { if (h3.p === undefined) { delete x.a; used(h3.p); } } catch { } does = (): void => { };
const h4 = new H(); does = (): void => { h4.p = new B(); }; try { if (h4.p === undefined) { Object.keys(x); used(h4.p); } } catch { } does = (): void => { };
const h5 = new H(); does = (): void => { h5.p = new B(); }; try { if (h5.p === undefined) { x instanceof H; used(h5.p); } } catch { } does = (): void => { };
const h6 = new H(); does = (): void => { h6.p = new B(); }; try { if (h6.p === undefined) { Object.getPrototypeOf(x); used(h6.p); } } catch { } does = (): void => { };
const h7 = new H(); does = (): void => { h7.p = new B(); }; try { if (h7.p === undefined) { Object.hasOwn(x, "a"); used(h7.p); } } catch { } does = (): void => { };
const h8 = new H(); does = (): void => { h8.p = new B(); }; try { if (h8.p === undefined) { x.hasOwnProperty("a"); used(h8.p); } } catch { } does = (): void => { };
const h9 = new H(); does = (): void => { h9.p = new B(); }; try { if (h9.p === undefined) { Object.getOwnPropertyDescriptor(x, "a"); used(h9.p); } } catch { } does = (): void => { };
const h10 = new H(); does = (): void => { h10.p = new B(); }; try { if (h10.p === undefined) { Object.defineProperty(x, "a", { value: 1 }); used(h10.p); } } catch { } does = (): void => { };
const h11 = new H(); does = (): void => { h11.p = new B(); }; try { if (h11.p === undefined) { Object.setPrototypeOf(x, null); used(h11.p); } } catch { } does = (): void => { };
const h12 = new H(); does = (): void => { h12.p = new B(); }; try { if (h12.p === undefined) { Object.isExtensible(x); used(h12.p); } } catch { } does = (): void => { };
const h13 = new H(); does = (): void => { h13.p = new B(); }; try { if (h13.p === undefined) { Object.isFrozen(x); used(h13.p); } } catch { } does = (): void => { };
const h14 = new H(); does = (): void => { h14.p = new B(); }; try { if (h14.p === undefined) { for (const i in x) { }; used(h14.p); } } catch { } does = (): void => { };
const h15 = new H(); does = (): void => { h15.p = new B(); }; try { if (h15.p === undefined) { ({ ...x }); used(h15.p); } } catch { } does = (): void => { };
const h16 = new H(); does = (): void => { h16.p = new B(); }; try { if (h16.p === undefined) { const { ...r } = x; used(h16.p); } } catch { } does = (): void => { };
const h17 = new H(); does = (): void => { h17.p = new B(); }; try { if (h17.p === undefined) { `${x}`; used(h17.p); } } catch { } does = (): void => { };
const h18 = new H(); does = (): void => { h18.p = new B(); }; try { if (h18.p === undefined) { x[k]; used(h18.p); } } catch { } does = (): void => { };
const h19 = new H(); does = (): void => { h19.p = new B(); }; try { if (h19.p === undefined) { x[k] = 1; used(h19.p); } } catch { } does = (): void => { };
const h20 = new H(); does = (): void => { h20.p = new B(); }; try { if (h20.p === undefined) { x.a++; used(h20.p); } } catch { } does = (): void => { };
const h21 = new H(); does = (): void => { h21.p = new B(); }; try { if (h21.p === undefined) { Reflect.has(x, "a"); used(h21.p); } } catch { } does = (): void => { };
const h22 = new H(); does = (): void => { h22.p = new B(); }; try { if (h22.p === undefined) { x.__proto__; used(h22.p); } } catch { } does = (): void => { };
const h23 = new H(); does = (): void => { h23.p = new B(); }; try { if (h23.p === undefined) { H.prototype.isPrototypeOf(x); used(h23.p); } } catch { } does = (): void => { };
const h24 = new H(); does = (): void => { h24.p = new B(); }; try { if (h24.p === undefined) { Object.getOwnPropertyNames(x); used(h24.p); } } catch { } does = (): void => { };
const h25 = new H(); does = (): void => { h25.p = new B(); }; try { if (h25.p === undefined) { Object.entries(x); used(h25.p); } } catch { } does = (): void => { };
const h26 = new H(); does = (): void => { h26.p = new B(); }; try { if (h26.p === undefined) { Reflect.deleteProperty(x, "a"); used(h26.p); } } catch { } does = (): void => { };
const h27 = new H(); does = (): void => { h27.p = new B(); }; try { if (h27.p === undefined) { Reflect.getPrototypeOf(x); used(h27.p); } } catch { } does = (): void => { };
const h28 = new H(); does = (): void => { h28.p = new B(); }; try { if (h28.p === undefined) { Object.prototype.toString.call(x); used(h28.p); } } catch { } does = (): void => { };
const h29 = new H(); does = (): void => { h29.p = new B(); }; try { if (h29.p === undefined) { x == 1; used(h29.p); } } catch { } does = (): void => { };
const h30 = new H(); does = (): void => { h30.p = new B(); }; try { if (h30.p === undefined) { JSON.stringify({ x }); used(h30.p); } } catch { } does = (): void => { };
const h32 = new H(); does = (): void => { h32.p = new B(); }; try { if (h32.p === undefined) { new Intl.NumberFormat(undefined, x); used(h32.p); } } catch { } does = (): void => { };
const h33 = new H(); does = (): void => { h33.p = new B(); }; try { if (h33.p === undefined) { x instanceof A; used(h33.p); } } catch { } does = (): void => { };
// who hands it on asks it for nothing, and nor does a function of the program's that does nothing with it
const j = new H(), same = (v: any): any => v; does = (): void => { j.p = new B(); };
if (j.p === undefined) { typeof x; x === k; !x; same(x); used(j.p); }
x.a; console.log(j.p);
// in part: 9:191, 9:281

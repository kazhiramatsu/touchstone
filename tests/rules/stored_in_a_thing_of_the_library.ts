// open: 13:106, 14:109, 15:110, 16:122, 17:118, 18:121, 19:108, 20:114, 21:204, 22:125, 23:105, 24:102, 25:104, 26:100, 27:111, 28:113, 29:105, 30:110, 31:108
// The library makes a text of what is stored in some of its things, and that runs what the program has for it: after that a property need
// not be what a test has said of it. (The last five store no more than a text or a number.)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A): void } = (v: any): void => { };
let does: () => void = () => { };
const url: any = new URL("https://example.invalid/#x"), o: any = { toString(): string { does(); return "x"; } }, mine: any = { n: 1 }, two: any = 2;
const stores = (): void => { url.hash = o; };
class K { m(): void { url.hash = o; } set s(x: any) { url.hash = x; } get g(): any { url.hash = o; return 1; } }
const k = new K();
const h0 = new H(); does = (): void => { h0.p = new B(); }; if (h0.p === undefined) { url.hash = o; used(h0.p); } does = (): void => { };
const h1 = new H(); does = (): void => { h1.p = new B(); }; if (h1.p === undefined) { url["hash"] = o; used(h1.p); } does = (): void => { };
const h2 = new H(); does = (): void => { h2.p = new B(); }; if (h2.p === undefined) { [url.hash] = [o]; used(h2.p); } does = (): void => { };
const h3 = new H(); does = (): void => { h3.p = new B(); }; if (h3.p === undefined) { ({ x: url.hash } = { x: o }); used(h3.p); } does = (): void => { };
const h4 = new H(); does = (): void => { h4.p = new B(); }; if (h4.p === undefined) { for (url.hash of [o]) { } used(h4.p); } does = (): void => { };
const h5 = new H(); does = (): void => { h5.p = new B(); }; if (h5.p === undefined) { Reflect.set(url, "hash", o); used(h5.p); } does = (): void => { };
const h6 = new H(); does = (): void => { h6.p = new B(); }; if (h6.p === undefined) { url.hash &&= o; used(h6.p); } does = (): void => { };
const h7 = new H(); does = (): void => { h7.p = new B(); }; if (h7.p === undefined) { process.env.TS_X = o; used(h7.p); } does = (): void => { };
const h8 = new H(); does = (): void => { h8.p = new B(); }; if (h8.p === undefined) { Object.defineProperty(process.env, "TS_X", { value: o, writable: true, enumerable: true, configurable: true }); used(h8.p); } does = (): void => { };
const h9 = new H(); does = (): void => { h9.p = new B(); }; if (h9.p === undefined) { Object.assign(url, { hash: o }); used(h9.p); } does = (): void => { };
const h10 = new H(); does = (): void => { h10.p = new B(); }; if (h10.p === undefined) { stores(); used(h10.p); } does = (): void => { };
const h11 = new H(); does = (): void => { h11.p = new B(); }; if (h11.p === undefined) { k.m(); used(h11.p); } does = (): void => { };
const h12 = new H(); does = (): void => { h12.p = new B(); }; if (h12.p === undefined) { k.s = o; used(h12.p); } does = (): void => { };
const h13 = new H(); does = (): void => { h13.p = new B(); }; if (h13.p === undefined) { k.g; used(h13.p); } does = (): void => { };
const h14 = new H(); does = (): void => { h14.p = new B(); }; if (h14.p === undefined) { url.hash = "x"; used(h14.p); } does = (): void => { };
const h15 = new H(); does = (): void => { h15.p = new B(); }; if (h15.p === undefined) { url.hash ||= "x"; used(h15.p); } does = (): void => { };
const h16 = new H(); does = (): void => { h16.p = new B(); }; if (h16.p === undefined) { mine.n++; used(h16.p); } does = (): void => { };
const h17 = new H(); does = (): void => { h17.p = new B(); }; if (h17.p === undefined) { mine.n += two; used(h17.p); } does = (): void => { };
const h18 = new H(); does = (): void => { h18.p = new B(); }; if (h18.p === undefined) { mine.n |= 1; used(h18.p); } does = (): void => { };

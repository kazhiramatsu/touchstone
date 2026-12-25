// open: 15:97, 16:97
// The library makes a text of what is stored in some of its things, and that runs what the program has for it: here in a getter that
// also makes a text of a number, by itself or in a getter that it asks. (A store may do that anyhow, whatever it is stored in.)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
let does: () => void = () => { };
const two: number = 2;
const url: any = new URL("https://example.invalid/#x"), o: any = { toString(): string { does(); return "x"; } };
class Inner { get t(): number { url.hash = o; return 1; } }
class K { get s(): string { url.hash = o; return `${+two}`; } }
class Outer { i = new Inner(); get r(): string { return `${+two}${this.i.t}`; } }
const k = new K(), q = new Outer();
const h0 = new H(); does = (): void => { h0.p = new B(); }; if (h0.p === undefined) { k.s; used(h0.p); } does = (): void => { };
const h1 = new H(); does = (): void => { h1.p = new B(); }; if (h1.p === undefined) { q.r; used(h1.p); } does = (): void => { };

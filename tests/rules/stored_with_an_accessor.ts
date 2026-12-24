// open: 8:45
// (the method may be what an accessor gives, and that runs by itself)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h = new H(), url: any = new URL("https://example.invalid/"), o: any = { get toString(): any { h.p = new B(); return (): string => "x"; } };
if (h.p === undefined) { url.hash = o; used(h.p); }

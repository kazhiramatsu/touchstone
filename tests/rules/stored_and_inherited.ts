// open: 8:45
// (what makes a text of it may stand above it)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h = new H(), url: any = new URL("https://example.invalid/"), o: any = Object.create({ toString(): string { h.p = new B(); return "x"; } });
if (h.p === undefined) { url.hash = o; used(h.p); }

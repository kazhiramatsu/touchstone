// open: 8:45
// (an object without a `toString` that can be called is asked for its `valueOf`)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h = new H(), url: any = new URL("https://example.invalid/"), o: any = { toString: undefined, valueOf(): any { h.p = new B(); return "x"; } };
if (h.p === undefined) { url.hash = o; used(h.p); }

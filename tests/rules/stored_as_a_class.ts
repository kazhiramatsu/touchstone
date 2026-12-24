// open: 9:45
// (a class is asked like any object)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
class T { static toString(): string { h.p = new B(); return "x"; } }
const h = new H(), url: any = new URL("https://example.invalid/"), o: any = T;
if (h.p === undefined) { url.hash = o; used(h.p); }

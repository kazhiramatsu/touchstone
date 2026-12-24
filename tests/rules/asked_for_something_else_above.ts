// open: 9:59
// (and for one whose own accessor stands above it)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h = new H();
const re: any = { __proto__: { __proto__: /a/, get global(): boolean { h.p = new B(); return true; } } };
if (h.p === undefined) { try { re.flags; } catch { } used(h.p); }

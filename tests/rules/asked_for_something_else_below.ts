// open: 9:59
// (so does the library's accessor for an object of the program's that inherits it, and that has an accessor itself)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h = new H();
const re: any = { __proto__: /a/, get global(): boolean { h.p = new B(); return true; } };
if (h.p === undefined) { try { re.flags; } catch { } used(h.p); }

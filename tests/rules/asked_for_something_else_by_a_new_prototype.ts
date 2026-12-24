// open: 9:41
// (and for one that has got another prototype, with an accessor on it)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h = new H(), re: any = new RegExp("a"), up: any = { __proto__: /a/, get global(): boolean { h.p = new B(); return true; } };
Object.setPrototypeOf(re, up);
if (h.p === undefined) { re.flags; used(h.p); }

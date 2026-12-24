// open: 8:41
// (without such an accessor nothing of the program's runs there)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A): void } = (v: any): void => { };
const h = new H(), re: any = /a/;
if (h.p === undefined) { re.flags; used(h.p); }

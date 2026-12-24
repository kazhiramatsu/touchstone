// open: 8:53
// (each element of a list is asked)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const h = new H(), o: any = [{ toString(): string { h.p = new B(); return "x"; } }];
if (h.p === undefined) { process.env.TS_X = o; used(h.p); }

// open: 11:50
// (and the one that stands on another prototype that the program has given it)
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const it: any = process.stderr, state: any = it._writableState, h = new H();
const up: any = { __proto__: Object.getPrototypeOf(it), get _writableState(): any { h.p = new B(); return state; } };
delete it._writableState;
Object.setPrototypeOf(it, up);
if (h.p === undefined) { it.writableLength; used(h.p); }

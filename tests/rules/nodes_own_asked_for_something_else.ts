// open: 10:108
// A thing of Node's that nothing is known of asks itself for something else than it is asked for, and finds the accessor that the program has given it.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
let does: () => void = () => { };
const it: any = process.stderr, state: any = it._writableState;
Object.defineProperty(it, "_writableState", { configurable: true, get(): any { does(); return state; } });
const h = new H(); does = (): void => { h.p = new B(); }; if (h.p === undefined) { it.writableLength; used(h.p); } does = (): void => { };

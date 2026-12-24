// open: 10:106, 11:112
// What stands between brackets is made a text, and where that is a proxy its trap runs, whoever is asked for something by the name.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
let does: () => void = () => { };
const go = (): any => { const f = does; f(); return undefined; };
const x: any = new Proxy<any>({ a: 1 }, { get(t, k) { go(); return Reflect.get(t, k); } }), own: any = { }, other: any = { }, mine: any = { };
const h0 = new H(); does = (): void => { h0.p = new B(); }; try { if (h0.p === undefined) { own[x]; used(h0.p); } } catch { } does = (): void => { };
const h1 = new H(); does = (): void => { h1.p = new B(); }; try { if (h1.p === undefined) { other[x] = 1; used(h1.p); } } catch { } does = (): void => { };
const h2 = new H(); does = (): void => { h2.p = new B(); }; if (h2.p === undefined) { mine["a"]; mine["a"] = 1; used(h2.p); } does = (): void => { };

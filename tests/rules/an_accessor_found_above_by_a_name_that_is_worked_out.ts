// open: 11:80, 13:93, 18:80, 20:96, 25:80, 27:84
// `o[k]` may run a getter that `o` has from somewhere else: from what the program has made its prototype, or where the program has defined one on a
// prototype of a class. No class of the program declares any accessor here.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const k = ["now", "flag"][Number(1)] ?? "now";
let does: () => void = () => { };
const up = () => ({ get flag(): boolean { does(); return true; } });
const h1 = new H(), o1: any = Object.create(up());
does = (): void => { h1.p = new B(); }; if (h1.p === undefined) { o1[k]; const g1: A | undefined = h1.p; console.log(typeof g1); }
const h2 = new H(), o2: any = { __proto__: { __proto__: up() } };
does = (): void => { h2.p = new B(); }; if (h2.p === undefined) { Reflect.get(o2, k); const g2: A | undefined = h2.p; console.log(typeof g2); }
class C { c = 1; }
class D extends C { d = 1; }
Object.defineProperty(C.prototype as object, "flag", { get(): boolean { does(); return true; } });
const h3 = new H(), o3: any = new D();
does = (): void => { h3.p = new B(); }; if (h3.p === undefined) { o3[k]; const g3: A | undefined = h3.p; console.log(typeof g3); }
const h4 = new H(), o4: any = Object.create(new D());
does = (): void => { h4.p = new B(); }; if (h4.p === undefined) { const { [k]: z } = o4; const g4: A | undefined = h4.p; console.log(typeof g4); }
class S { }
class T extends S { }
Object.defineProperty(S, "flag", { get(): boolean { does(); return true; } });
const h5 = new H(), o5: any = T;
does = (): void => { h5.p = new B(); }; if (h5.p === undefined) { o5[k]; const g5: A | undefined = h5.p; console.log(typeof g5); }
const h6 = new H(), o6: any = Object.create({ set flag(v: number) { does(); } });
does = (): void => { h6.p = new B(); }; if (h6.p === undefined) { o6[k] = 1; const g6: A | undefined = h6.p; console.log(typeof g6); }
// (and this one finds none)
const h7 = new H(), o7: any = Object.create({ flag: true });
does = (): void => { h7.p = new B(); }; if (h7.p === undefined) { o7[k]; const g7: A | undefined = h7.p; console.log(typeof g7); }
export {};

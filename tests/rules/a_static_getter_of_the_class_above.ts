// open: 11:80
// `D[k]` may run a static getter that C declares, though D is no instance of C.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const k = ["now", "flag"][Number(1)] ?? "now";
let does: () => void = () => { };
class C { static get flag(): boolean { does(); return true; } }
class D extends C { }
const h1 = new H(), o1: any = D;
does = (): void => { h1.p = new B(); }; if (h1.p === undefined) { o1[k]; const g1: A | undefined = h1.p; console.log(typeof g1); }
class E { }
const h2 = new H(), o2: any = E;
does = (): void => { h2.p = new B(); }; if (h2.p === undefined) { o2[k]; const g2: A | undefined = h2.p; console.log(typeof g2); }
export {};

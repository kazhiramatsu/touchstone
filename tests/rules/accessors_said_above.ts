// open: 6:21, 7:21, 8:24
// What an accessor gives is asked for what the property is above, where it says nothing itself; a static one for nothing.
class A { a: string = "a"; }
class B { b: string = "b"; }
class P { get x(): A { return new A(); } get y(): A { return new A(); } static get s(): A { return new A(); } } interface Z { z: A }
class Q extends P { override get x() { return new B() as any; } override get y(): any { return new B(); } static override get s() { return new B() as any; } }
class R extends Q { override get x() { return new B() as any; } override get y() { return new B() as any; } }
class S implements Z { get z() { return new B() as any; } }
const q: any = new Q(), r: any = new R(), s: any = new S(), p: any = new P();
console.log("", q.x instanceof A, q.y instanceof A, (Q as any).s instanceof A, r.x instanceof A, r.y instanceof A, s.z instanceof A, p.x instanceof A, p.y instanceof A, (P as any).s instanceof A);

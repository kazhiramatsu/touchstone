// open: 6:11, 7:11, 9:12, 10:34, 11:12, 12:61, 13:12, 14:38, 15:12, 16:53, 17:12, 18:18, 18:48, 19:12, 20:43, 21:12, 23:53, 24:12, 25:1, 25:25, 25:54, 26:12, 27:22, 27:52
// A class's prototype that the program hands to code nobody here has read may get anything there, by whatever way it is handed.
// (The last class stays as it is.)
// @ts-ignore
import { stub, Stub } from "data:text/javascript,export const stub = (o, k, f) => { o[k] = f; }; export class Stub { constructor(o, k, f) { if (o) o[k] = f; } put(o, k, f) { o[k] = f; } }; stub.own = function (k, f) { this[k] = f; }";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { }, f = (): any => new B();
class C0 { m(): any { return new A(); } }
stub(C0.prototype, "m", f); used(new C0().m());
class C1 { m(): any { return new A(); } }
const o: any = { stub }; o.stub(C1.prototype, "m", f); used(new C1().m());
class C2 { m(): any { return new A(); } }
new Stub(C2.prototype, "m", f); used(new C2().m());
class C3 { m(): any { return new A(); } }
new (Stub as any)().put(C3.prototype, "m", f); used(new C3().m());
class C4 { m(): any { return new A(); } }
(stub as any)(...[C4.prototype, "m", f]); used(new C4().m());
class C5 { m(): any { return new A(); } }
stub.own.call(C5.prototype, "m", f); used(new C5().m());
class C6 { m(): any { return new A(); } }
class D6 extends C6 { }
stub(Object.getPrototypeOf(new C6()), "m", f); used(new D6().m());
class C7 { m(): any { return new A(); } }
[C7.prototype].forEach((p) => stub(p, "m", f)); used(new C7().m());
class C8 { m(): any { return new A(); } }
new (Stub as any)(...[C8.prototype, "m", f]); used(new C8().m());
class C9 { m(): any { return new A(); } }
used(new C9().m());

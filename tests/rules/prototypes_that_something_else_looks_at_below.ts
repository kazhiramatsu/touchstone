// open: 5:11, 6:11, 8:11, 9:21, 12:6
// (or where it stands on what the class extends)
// @ts-ignore
import { stub } from "data:text/javascript,export const stub = (o, k, f) => { o[k] = f; }; stub.own = function (k, f) { this[k] = f; }";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { }, f = (): any => new B();
class C { m(): any { return new A(); } }
class D extends C { m(): any { return new A(); } }
(C.prototype as any).toString = stub.own;
(D.prototype as any).toString("m", f);
used(new D().m());

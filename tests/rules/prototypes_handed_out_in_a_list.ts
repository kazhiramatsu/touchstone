// open: 5:11, 6:11, 8:11, 9:18, 9:47
// (or among the elements of a list)
// @ts-ignore
import { stub, Stub } from "data:text/javascript,export const stub = (o, k, f) => { o[k] = f; }; export class Stub { constructor(o, k, f) { if (o) o[k] = f; } put(o, k, f) { o[k] = f; } }; stub.own = function (k, f) { this[k] = f; }";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { }, f = (): any => new B();
class C { m(): any { return new A(); } }
(stub as any)(...[C.prototype, "m", f]); used(new C().m());

// open: 5:11, 6:11, 8:11, 9:23, 11:6
// (or where an accessor gives it)
// @ts-ignore
import { stub } from "data:text/javascript,export const stub = (o, k, f) => { o[k] = f; }; stub.own = function (k, f) { this[k] = f; }";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { }, f = (): any => new B();
class C { m(): any { return new A(); } }
Object.defineProperty(C.prototype, "valueOf", { get(): any { return stub.own; } });
(C.prototype as any).valueOf("m", f);
used(new C().m());

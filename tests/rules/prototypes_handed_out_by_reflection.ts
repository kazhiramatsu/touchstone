// open: 5:11, 6:11, 8:11, 9:15, 9:25, 9:54
// (or a function that has it for `this`)
// @ts-ignore
import { stub, Stub } from "data:text/javascript,export const stub = (o, k, f) => { o[k] = f; }; export class Stub { constructor(o, k, f) { if (o) o[k] = f; } put(o, k, f) { o[k] = f; } }; stub.own = function (k, f) { this[k] = f; }";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { }, f = (): any => new B();
class C { m(): any { return new A(); } }
Reflect.apply(stub.own, C.prototype, ["m", f]); used(new C().m());

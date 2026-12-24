// open: 6:11
// (what the program hands to a function of its own nobody else changes)
// @ts-ignore
import { stub, Stub } from "data:text/javascript,export const stub = (o, k, f) => { o[k] = f; }; export class Stub { constructor(o, k, f) { if (o) o[k] = f; } put(o, k, f) { o[k] = f; } }; stub.own = function (k, f) { this[k] = f; }";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { }, f = (): any => new B();
class C { m(): any { return new A(); } }
const same = (v: any): any => v; same(C.prototype); stub({}, "m", f); used(new C().m());

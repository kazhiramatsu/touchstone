// open: 5:11, 6:11, 8:11, 10:6
// (a text that nobody writes out may name it)
// @ts-ignore
import { stub } from "data:text/javascript,export const stub = (o, k, f) => { o[k] = f; }; stub.own = function (k, f) { this[k] = f; }";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { }, f = (): any => new B();
class C { m(): any { return new A(); } }
for (const k of Object.getOwnPropertyNames(C)) if (typeof (C as any)[k] === "object") stub((C as any)[k], "m", f);
used(new C().m());

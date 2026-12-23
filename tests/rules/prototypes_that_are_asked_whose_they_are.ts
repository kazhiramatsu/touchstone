// open: 8:11
// (who asks whose instance a prototype is hands it to nobody who would change it)
// @ts-ignore
import { says } from "data:text/javascript,export const says = (x) => false;";
class A { a = 1; }
class B { b = 2; }
const used: { (v: A): void } = (v: any): void => { };
class C { m(): any { return new A(); } }
class S { }
Object.defineProperty(S, Symbol.hasInstance, { value: says });
says(new B());
if (!(C.prototype instanceof S)) used(new C().m());

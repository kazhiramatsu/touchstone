// open: 7:11, 9:1, 9:34, 9:70, 9:109, 9:139, 9:163
// What every object inherits of the library's puts nothing on what it is called for, though somebody has read none of it.
// @ts-ignore
import { stub } from "data:text/javascript,export const stub = (x) => x;";
class A { a = 1; }
class B { b = 2; }
class C { m(): any { return new A(); } }
stub(new B());
C.prototype.hasOwnProperty("m"); C.prototype.isPrototypeOf(stub(1)); C.prototype.propertyIsEnumerable("m"); C.prototype.toLocaleString(); C.prototype.toString(); C.prototype.valueOf();
const x: A = new C().m();

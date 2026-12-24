// open: 6:11, 7:11, 8:11, 10:1, 10:34, 10:60, 10:70, 10:109, 10:139, 10:163, 11:7
// What every object inherits of the library's puts nothing on what it is called for. That it is only the library's nobody says here:
// what it is called for counts as handed out.
// @ts-ignore
import { stub } from "data:text/javascript,export const stub = (x) => x;";
class A { a = 1; }
class B { b = 2; }
class C { m(): any { return new A(); } }
stub(new B());
C.prototype.hasOwnProperty("m"); C.prototype.isPrototypeOf(stub(1)); C.prototype.propertyIsEnumerable("m"); C.prototype.toLocaleString(); C.prototype.toString(); C.prototype.valueOf();
const x: A = new C().m();

// open: 6:11, 7:11, 8:11
// Code from outside finds a class's prototype above an instance. In a program that has got hold of none itself it is taken to leave
// that as it is.
// @ts-ignore
import { take } from "data:text/javascript,export const take = (...xs) => { };";
class A { a = 1; }
class B { b = 2; }
class C { m(): any { return new A(); } }
take(new C(), new B());
const x: A = new C().m(); console.log(x.a);

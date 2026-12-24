// open: 5:11, 6:11, 11:7, 11:22
// What every instance of a class has itself may have been taken away by code that nobody knows. Then one finds what is above it.
// @ts-ignore
import { drop } from "data:text/javascript,export const drop = (o) => { delete o.k; };";
class A { a = 1; }
class B { b = 2; }
class Has { k: any = new A(); }
(Has.prototype as any).k = new B();
const has: any = new Has(); drop(has);
let bare: any = new A(); if (!Object.hasOwn(has, "k")) bare = has;
const x1: A = has.k, x2: A = bare;
console.log(x1, x2);

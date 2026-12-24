// open: 7:11, 8:82, 10:57, 11:55, 13:7, 16:56
// Code that nobody knows gives what it has been given an accessor, one of its own or one that it has been given: reading and
// storing calls that, and so the program finds it.
// @ts-ignore
import { gives } from "data:text/javascript,export const gives = (o, f) => { Object.defineProperty(o, 'x', { get: f, set: f, configurable: true }); };";
class A { a = 1; }
class B { b = 2; }
const o: any = {}, held: any = {}, f = function (this: any, v: any): any { const a: A = v; console.log(a); return new B(); };
gives(o, f);
const d: any = Object.getOwnPropertyDescriptor(o, "x"), a1: A = d.get(new B());
const all: any = Object.getOwnPropertyDescriptors(o), a2: A = all.x.set(new B());
o.x = new B();
const a3: A = o.x;
console.log(a1, a2, a3);
// (what has been given to nobody has the accessors that the program has given it)
const own: any = { get y(): any { return new A(); } }, a4: A = own.y;
console.log(a4, Object.keys(held));

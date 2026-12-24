// open: 6:11, 7:12, 7:32, 7:52, 7:72, 7:92, 7:112, 7:132, 7:152, 9:7, 10:7, 12:7, 13:7, 14:39, 15:7, 16:33, 18:7
// A function from outside may be called with a `this` that the program gives it, by `call`, `apply` and what `bind` makes: it gets
// hold of that as of what it is given, and gives back whatever it has. So does `new` of one. Each has a class of its own here.
// @ts-ignore
import { own, first, Made } from "data:text/javascript,export const own = function (x) { return x === undefined ? this : x; }, first = (x) => x; export class Made { constructor(x) { this.x = x; } };";
class A { a = 1; }
class B1 { b = 1; } class B2 { b = 2; } class B3 { b = 3; } class B4 { b = 4; } class B5 { b = 5; } class B6 { b = 6; } class B7 { b = 7; } class B8 { b = 8; }
class C { c = 3; }
const r1: A = own.call(new B1());
const r2: A = own.apply(new B2(), []);
const bound: any = own.bind(new B3());
const r3: A = bound();
const r4: A = bound.call(new A(), new B4());
const made: any = new Made(new B5()), r5: A = made.x;
const r6: A = first(new B6());
const some: any[] = [new B7()], r7: A = first(...some);
const holder: any = new B8(); holder.own = own;
const r9: A = holder.own();
console.log(r1, r2, r3, r4, r5, r6, r7, r9 === holder);
// (what never went there is not what it gives)
const c = new C(), r8: C = c;
console.log(r8);

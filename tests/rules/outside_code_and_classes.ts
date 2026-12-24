// open: 6:11, 7:11, 8:11, 8:32, 8:57, 8:57, 8:63, 9:27, 9:56, 9:64, 11:43, 11:89, 13:29, 13:81, 13:91, 14:27, 14:43
// Code that nobody here has read has a class of the program's from an instance too. It makes instances of it with whatever it has,
// and of classes below it, which are then given what it likes.
// @ts-ignore
import { makes, below, proto, stores, calls } from "data:text/javascript,export const makes = (o, x) => new o.constructor(x), below = (C, x) => { class D extends C { constructor() { super(x); this.own = x; } } return new D(); }, proto = (C) => Object.create(C.prototype), stores = (o, x) => { o.kept = x; }, calls = (o, x) => o.takes(x);";
class A { a = 1; }
class B { b = 2; }
class C { kept: A; constructor(x: A) { this.kept = x; } takes(x: A): A { return x; } }
const c = new C(new A()), made: C = makes(c, new B()), x1: A = made.kept;
console.log(made instanceof C, x1);
const under: any = below(C, new B()); let x2: A = new A(); if (under instanceof C) x2 = under.kept;
console.log(x2, under.own);
const bare: any = proto(C), is: C = bare; console.log(bare instanceof C, typeof is.takes, is.kept);
stores(c, new B()); const x3: A = c.kept, x4: A = calls(c, new B());
console.log(x3, x4);

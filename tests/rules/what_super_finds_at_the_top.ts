// open: 10:27, 12:27, 14:27, 17:23, 18:6, 19:21
// What all objects have from the library `super` finds too, and that asks `this`.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), right: any = new A();
let one: any = right, two: any = right, three: any = right, four: any = right, five: any = right;

class X { get [Symbol.toStringTag](): string { one = there; return "x"; } said(): string { return super.toString(); } }
void new X().said(); used(one);
class Y { toString(): string { two = there; return "y"; } said(): string { return super.toLocaleString(); } }
void new Y().said(); used(two);
class Z0 { } class Z extends Z0 { get [Symbol.toStringTag](): string { five = there; return "z"; } said(): string { return super.toString(); } }
void new Z().said(); used(five);
const key: any = { toString(): string { three = there; return "k"; } };
const o: any = { has(k: any): boolean { return super.hasOwnProperty(k); }, itself(): any { return super.valueOf(); }, get [Symbol.toStringTag](): string { four = there; return "o"; }, said(): string { return super.toString(); }, held: there };
void o.has(key); used(three);
used(o.itself());
void o.said(); used(four);

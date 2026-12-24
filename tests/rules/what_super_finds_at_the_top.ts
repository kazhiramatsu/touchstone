// open: 10:27, 12:27, 14:27, 15:75, 15:115, 16:6, 16:52, 19:23, 20:6, 21:21, 25:6, 26:6, 28:6, 29:6, 30:6
// What all objects have from the library `super` finds too, and that asks `this`.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), right: any = new A();
let one: any = right, two: any = right, three: any = right, four: any = right, five: any = right, six: any = right;

class X { get [Symbol.toStringTag](): string { one = there; return "x"; } said(): string { return super.toString(); } }
void new X().said(); used(one);
class Y { toString(): string { two = there; return "y"; } said(): string { return super.toLocaleString(); } }
void new Y().said(); used(two);
class Z0 { } class Z extends Z0 { get [Symbol.toStringTag](): string { five = there; return "z"; } said(): string { return super.toString(); } }
void new Z().said(); used(five);
class Q { get [Symbol.toStringTag](): string { six = there; return "q"; } said(k: string): string { return (super[k as "toString"] as any)(); } }
void new Q().said(["to", "String"].join("")); used(six);
const key: any = { toString(): string { three = there; return "k"; } };
const o: any = { has(k: any): boolean { return super.hasOwnProperty(k); }, itself(): any { return super.valueOf(); }, get [Symbol.toStringTag](): string { four = there; return "o"; }, said(): string { return super.toString(); } };
void o.has(key); used(three);
used(o.itself());
void o.said(); used(four);

// a class with none above it has what all functions have
class C { static reads(): any { return super.toString; } static none(): any { return (super.k as any); } static said(): any { return super.name; } static many(): any { return super.length; } }
used(C.reads());
used(C.none());
const named: any = { "": there }, first: any = { 0: there };
used(named[C.said()]);
used(first[C.many()]);
used(named[C.none()]);

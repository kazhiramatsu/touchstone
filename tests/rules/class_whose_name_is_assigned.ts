// open: 7:9, 8:9
// What a class has itself is put on the class, and not on what its name stands for later.
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; } class E { e = 5; }
class Kept { static readonly v: any = new B(); static own(): any { return new D(); } }
const kept: any = Kept; (Kept as any) = undefined;
if (Kept !== undefined) console.log(Kept);
{ const x: A = kept.v; console.log(x); }
{ const x: C = kept.own(); console.log(x); }
let Other: any = class { static made(): E { return new E(); } }; { const x: E = Other.made(); Other = null; console.log(x); }

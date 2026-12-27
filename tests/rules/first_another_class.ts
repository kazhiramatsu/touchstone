// open: 7:14, 7:48, 7:65
// first: 7:14
// An instance of the class below passes, and one of a class beside it does not.
class A { a: number | string = 1; }
class B extends A { b = 2; }
class C { a = "c"; }
const get = (a: A): number | string => { const b: A = a; return b.a; };
console.log(get(new A()), get(new B()));
console.log(get(new C() as any));

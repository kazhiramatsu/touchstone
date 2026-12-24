// open: 4:11, 7:7
// So does `Array.of`, whoever calls it.
class A { a = 1; }
class B { b = 2; }
class C { }
const of: any = Array.of; of.call(function (): any { return C.prototype; }, new B());
const x: A = (new C() as any)[0]; console.log(x);

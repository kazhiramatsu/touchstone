// open: 4:11, 7:7
// `Array.from` puts its elements on what the function makes that is its `this`: here on a class's prototype.
class A { a = 1; }
class B { b = 2; }
class C { }
Array.from.call(function (): any { return C.prototype; } as any, [new B()] as any);
const x: A = (new C() as any)[0]; console.log(x);

// open: 4:11, 7:7
// The last argument of `Reflect.set` is what gets the value: here a class's prototype.
class A { a = 1; }
class B { b = 2; }
class C { }
Reflect.set({}, "other", new B(), C.prototype);
const x: A = (new C() as any).other; console.log(x);

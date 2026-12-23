// open: 5:32, 6:7
// And where it makes something.
class A { a = 1; }
class C { }
console.log(typeof new WeakRef(C.prototype));
const x: A = (new C() as any).other; console.log(x);

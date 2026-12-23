// open: 5:11
// (the setter alone may say what the getter gives)
class A { a = 1; }
class B { b = 2; }
class C { get x() { return new B() as any; } set x(v: A) { } }
console.log(new C().x);

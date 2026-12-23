// open: 6:53
// (what a constructor has been given may be something else when `super(...)` has been called)
class A { a = 1; }
class B { b = 2; }
class Up { constructor(readonly of: any) { } }
class Down extends Up { constructor(x: any) { const was: A = x; super(x = new B()); console.log(was); } }
console.log(new Down(new A()).of);

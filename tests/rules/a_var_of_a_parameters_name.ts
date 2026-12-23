// open: 6:9, 8:9, 8:21, 11:20, 15:7
// A default value sees the parameter, and the `var` of its name in the body begins with what that has.
class A { a = 1; }
class B { b = 2; }
function f(x: any, y = () => x) {
  const was: A = x; console.log(was);
  var x: any = new B();
  const p: A = y(), q: A = x; console.log(p, q);
}
f(new A());
function g(v: any, w: A = v) { var v: any; console.log(w); }
g(new B());
var z: any = new A();
var { z } = { z: new B() };
const u: A = z; console.log(u);

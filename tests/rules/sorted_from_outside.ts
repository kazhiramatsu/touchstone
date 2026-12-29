// open: 5:14, 5:34, 13:5
// What a `sort` of something from outside gives may be undefined: that of URLSearchParams.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { console.log(x.a); }

function pick(x: unknown): A | B {
  if (x === undefined) return new B();
  return new A();
}

const u: URLSearchParams = JSON.parse("null") ?? new URLSearchParams("b=1&a=2");
use(pick(u.sort()) as A);

// open: 4:14, 4:34, 14:7
// What a `sort` of something from outside gives may be undefined: not only arrays have one.
class A { a = 1; }
function use(x: A) { console.log(x.a); }
class B { b = 2; }

function pick(x: unknown): A | B {
  if (x === undefined) return new B();
  return new A();
}

const u: any = new Blob(["x"]).stream();
try {
  use(pick(u.sort()) as A);
} catch (e) { console.log(e instanceof TypeError); }

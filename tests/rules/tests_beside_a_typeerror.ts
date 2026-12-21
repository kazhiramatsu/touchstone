// open: 20:12
// tested: 20:12; without: 20:12
// No test is written where the program has a TypeError of its own: the test throws the library's by that name.
class A { a = 1; }
class B { b = 2; }

function use(x: A) {
  console.log("in use:", x instanceof A, x);
}

class TypeError {
  constructor(_msg: string) {
    const y: unknown = new B();
    use(y as A);
  }
}

function check(x: unknown) {
  try {
    return x as A;
  } catch (e) {
    console.log("is Error:", e instanceof Error);
    return undefined;
  }
}

check(new B());

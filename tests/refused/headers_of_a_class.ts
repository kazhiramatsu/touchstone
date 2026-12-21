// no rule: 18:1
// Headers made of a function read what it has, its prototype among them: no rule follows that.
class A { a = 1; }
class B { b = 2; }

function use(x: A) {
  console.log("in use:", x instanceof A, x);
}

class T {
  toString() {
    const x: unknown = new B();
    use(x as A);
    return "x";
  }
}

new Headers(T as unknown as HeadersInit);

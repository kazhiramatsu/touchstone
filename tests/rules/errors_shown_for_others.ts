// open: 6:14, 13:9
// An error's `toString` reads the name and the message of whatever it is called with.
class A { a = 1; }
class B { b = 2; }

function use(x: A) {
  console.log("in use:", x instanceof A, x);
}

const o = {
  get name() {
    const x: unknown = new B();
    use(x as A);
    return "E";
  },
  toString: new Error().toString,
};

o.toString();

// open: 6:14, 13:9
// Node shows an encoder's encoding, which a class below it may give by a getter.
class A { a = 1; }
class B { b = 2; }

function use(x: A) {
  console.log("in use:", x instanceof A, x);
}

class MyEncoder extends TextEncoder {
  get encoding() {
    const x: unknown = new B();
    use(x as A);
    return "utf-8";
  }
}

console.log(new MyEncoder());

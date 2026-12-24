// open: 7:14, 7:29, 12:3, 15:37, 21:32
// What nobody catches Node shows, and where that throws it writes the stack as a text, and where this is none the value
// itself. All of that runs when the program has ended.
// ends early: exit status 1
class A { a = 1; }
class B { b = 2; }
function use(x: A) { return x.a; }
class Thrown {
  // (a class is shown with its name, and this one cannot become a text: that throws)
  static name: any = Symbol("none");
  of = Thrown;
  stack = {
    toString() {
      const b: unknown = new B();
      console.log("the stack:", use(b as A));
      return "";
    },
  };
  toString() {
    const b: unknown = new B();
    console.log("itself:", use(b as A));
    return "a text";
  }
}
throw new Thrown();

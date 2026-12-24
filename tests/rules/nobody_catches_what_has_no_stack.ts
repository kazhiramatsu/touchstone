// open: 6:14, 6:29, 10:3, 13:36, 17:3, 20:39
// Where what nobody catches cannot be shown and has no stack, Node writes its name and its message as texts.
// ends early: Thrown: a text
class A { a = 1; }
class B { b = 2; }
function use(x: A) { return x.a; }
class Thrown {
  static name: any = Symbol("none");
  of = Thrown;
  name = {
    toString() {
      const b: unknown = new B();
      console.log("the name:", use(b as A));
      return "Thrown";
    },
  };
  message = {
    toString() {
      const b: unknown = new B();
      console.log("the message:", use(b as A));
      return "a text";
    },
  };
}
throw new Thrown();

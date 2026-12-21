// no rule: 10:13
// A symbol of the library's has no rule however it is read, by `Reflect.get` as well.
class A { a = 1; }
class B { b = 2; }

function use(x: A) {
  console.log("in use:", x instanceof A, x);
}

const sym = Reflect.get(Symbol("x").constructor, "hasInstance");
const Fake: any = {
  [sym]: () => {
    const x: unknown = new B();
    use(x as A);
    return true;
  },
};

({}) instanceof Fake;

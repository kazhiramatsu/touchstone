// open: 5:14, 5:34, 11:11
// What is stored under a symbol that a test has made one is stored as any symbol is, and the library calls it there.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { console.log(x.a); }

const sym = (Symbol("x").constructor as any).replace;
if (typeof sym === "symbol") {
  const o: any = {
    [sym]: () => {
      use(new B() as unknown as A);
      return "ok";
    },
  };
  "a".replace(o, "b");
}

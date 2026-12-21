// no rule: 10:13
// `Symbol` reached through a symbol's `constructor` has the library's symbols, `iterator` among them.
class A { a = 1; }
class B { b = 2; }

function use(x: A) {
  console.log("in use:", x instanceof A, x);
}

const sym = (Symbol("x").constructor as any).iterator;
if (typeof sym === "symbol") {
  const o: any = {
    [sym]: () => {
      const x: unknown = new B();
      use(x as A);
      return { next: () => ({ done: true, value: undefined }) };
    },
  };
  for (const _ of o) {}
}

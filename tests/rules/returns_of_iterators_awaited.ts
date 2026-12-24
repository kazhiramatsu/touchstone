// open: 5:14, 5:34, 14:18, 15:19, 26:23
// `for await` waits for what an iterator that is not async gives at its `return`, where it is left before its end.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { console.log(x.a); }

const xs = {
  [Symbol.iterator]() {
    return {
      next() { return { value: 1, done: false }; },
      return() {
        return {
          value: {
            then(resolve: (v: unknown) => void) {
              use(new B() as unknown as A);
              resolve(undefined);
            },
          },
          done: true,
        };
      },
    };
  },
};

for await (const _ of xs) {
  break;
}

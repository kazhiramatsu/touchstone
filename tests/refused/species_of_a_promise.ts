// no rule: 22:1, 24:1, 25:6
// `then` and `finally` ask a promise for its `constructor`, and make the promise that they give of its species: one that
// the program has given the promise, as a value or by a getter, has no rule.
class A { a = 1; }
class B { b = 2; }

function use(x: A) {
  console.log("in use:", x instanceof A, x);
}

class MyMap extends Map {
  constructor(executor: (res: (v: unknown) => void, rej: (e: unknown) => void) => void) {
    super();
    executor(() => {}, () => {});
    const x: unknown = new B();
    use(x as A);
  }
}

const p = Promise.resolve(1);
(p as any).constructor = MyMap;
p.then(() => {});
const q = Promise.resolve(2);
Object.defineProperty(q, "constructor", { get() { use(new B() as unknown as A); return Promise; } });
void q.finally(() => {});

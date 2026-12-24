// open: 7:14, 17:39, 19:9, 21:39, 23:9
// `catch` and `finally` call the promise's `then`, which may be one that the program has given it: what that gives is
// what they give.
class A { a = 1; }
class B { b = 2; }

function use(x: A) {
  console.log("in use:", x instanceof A, x);
}

const p = Promise.resolve(1);
(p as any).then = function () {
  return new B();
};

function run(flag: boolean) {
  const q: unknown = flag ? new A() : p.catch(() => 0);
  if (!(q instanceof Promise)) {
    use(q as A);
  }
  const r: unknown = flag ? new A() : p.finally(() => 0);
  if (!(r instanceof Promise)) {
    use(r as A);
  }
}

run(false);

// open: 5:14, 5:34, 8:3, 9:15, 10:9, 15:7
// A function of Promise's makes what its `this` is: as a value it may be called with a class of the program's for it.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { console.log(x.a); }

class C {
  static f = Promise.resolve;
  constructor(exec: (res: (v: unknown) => void, rej: (e: unknown) => void) => void) {
    use(new B() as unknown as A);
    exec(() => {}, () => {});
  }
}

const p: Promise<number> = C.f(1);
console.log(p instanceof Promise, p instanceof C);
// in part: 8:14

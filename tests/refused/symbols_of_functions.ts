// no rule: 7:14, 15:1
// The symbols that a class of the library's has are the library's own: `Symbol.species` among them.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { console.log(x.a); }

const [sp] = Object.getOwnPropertySymbols(Promise);
const p = Promise.resolve(1);
(p as any).constructor = {
  [sp!]: function (exec: (res: (v: unknown) => void, rej: (e: unknown) => void) => void) {
    use(new B() as unknown as A);
    return new Promise(exec);
  },
};
p.then(() => {});

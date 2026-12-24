// open: 5:14, 5:34, 15:8, 19:7
// `Object.getOwnPropertySymbols` by another name lists the iterator's symbol too.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { console.log(x.a); }

const getSyms = Object.getOwnPropertySymbols;
const src = {
  [Symbol.iterator]() {
    return {
      next() { return { value: new B(), done: false }; },
    };
  },
};
const [s] = getSyms(src);
const dst: any = {};
dst[s!] = (src as any)[s!];
for (const x of dst) {
  use(x as A);
  break;
}

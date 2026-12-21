// open: 8:14, 8:30, 17:56, 26:14, 26:30, 30:77, 54:14, 54:30, 63:47, 72:38, 76:14, 76:30
// What the library gives back: the errors of `Promise.any`, the promise that a listener of `unhandledRejection` is
// given, what `Array.from` takes by its indices, and what an object that `replace` or `split` is given has under one of
// the library's symbols, which `Symbol("x").constructor` has.
{
class A1 { a = 1; }
class B1 { b = 2; }
function use(x: A1) { return x.a; }

use(new A1());
async function main() {
  try {
    await Promise.any([Promise.reject(new B1())]);
  } catch (e: any) {
    const err = e.errors[0];
    if (err instanceof B1) {
      console.log("caught B1:", err instanceof B1, use(err as unknown as A1));
    }
  }
}
main();
}
{
class A2 { a = 1; }
class B2 { b = 2; }
function use(x: A2) { return x.a; }

use(new A2());
process.on("unhandledRejection", (_reason: unknown, p: any) => {
  if (p.extra instanceof B2) console.log("got:", p.extra instanceof B2, use(p.extra as unknown as A2));
});
const pr: any = new Promise((_res, rej) => rej(1));
pr.extra = new B2();
}
{
class B3 { b = 2; }

class Like3 {
  set [Symbol.iterator](_v: unknown) {}
  length = 1;
  0 = new B3();
}

const xs = Array.from(new Like3());
for (const x of xs) {
  if (x instanceof B3) {
    console.log(x.b);
  }
}
}
{
class A4 { a = 1; }
class B4 { b = 2; }
function use(x: A4) { return x.a; }

use(new A4());
const S = (Symbol("x") as unknown as { constructor: Record<string, symbol> }).constructor;
const trap = {
  [S.replace]: () => new B4(),
};
const r: unknown = "hi".replace(trap as unknown as string, "");
if (r instanceof B4) {
  console.log("got B4:", r instanceof B4, use(r as unknown as A4));
}
}
{
class A5 { a = 1; }
class B5 {
  length = "hi";
  b = 2;
  toString() {
    console.log("ran toString:", use(new B5() as unknown as A5));
    return "i";
  }
}
function use(x: A5) { return x.a; }

use(new A5());
const b: unknown = new B5();
"hi".split(b as string);
}

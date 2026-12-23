// no rule: 9:21, 16:29, 25:29
// What the library calls has no rule where that is one of the library's own things, whichever, and where a class is below
// `Promise`, whose methods make what its constructor makes.
{
class A1 { a = 1; }
function use(x: A1) { return x.a; }

async function main() {
  const arr = await Promise.resolve(new A1()).then([].constructor as unknown as (x: A1) => A1);
  console.log("arr:", Array.isArray(arr), arr instanceof A1, use(arr));
}
use(new A1());
main();
}
{
class MyPromise2<T> extends Promise<T> { tag = 1; }

const p = new MyPromise2<number>((res) => res(1));
const q: MyPromise2<number> | Promise<number> = p.then((x) => x);
if (q instanceof MyPromise2) {
  console.log(q.tag);
}
}
{
class MyPromise3<T> extends Promise<T> {
  set then(_v: unknown) {}
  tag = 42;
}

async function make(): Promise<unknown> {
  return new MyPromise3<number>((res) => res(1));
}

async function main() {
  const x = await make();
  if (x instanceof MyPromise3) {
    console.log(x.tag);
  }
}
main();
}

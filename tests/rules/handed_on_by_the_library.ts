// open: 8:9, 14:17, 20:7, 20:11, 20:12, 22:4, 22:17, 22:29, 24:14, 24:14, 24:41, 31:26, 31:34, 35:14, 35:30, 39:37
// What the library hands on: what an async generator's `next(v)` is handed, the text and the other argument that
// `replace` gives an object's method under a symbol, the listener of an event that is no error, and the promise that
// `rejectionHandled` gives its listener.
{
class A1 { a = 1; } class B1 { b = 2; }
async function* g(): AsyncGenerator<number, void, A1> {
  const x: A1 = yield 1;
  console.log(x instanceof A1);
}
async function main() {
  const it = g();
  await it.next();
  await it.next(new B1() as unknown as A1);
}
main();
}
{
class A2 { a = 1; } class B2 { b = 2; }
const S = (Symbol("x") as unknown as { constructor: Record<string, symbol> }).constructor;
const trap = {
  [S.replace]: (_s: string, by: A2) => { console.log(by instanceof A2); return "r"; },
};
"hi".replace(trap as unknown as string, new B2() as unknown as string);
}
{
class A3 { a = 1; } class B3 { b = 2; }
const box: { v: A3 | B3 } = { v: new A3() };
process.on("warning", () => { box.v = new B3(); });
process.emitWarning("w");
setTimeout(() => { const x: A3 = box.v as A3; console.log(x instanceof A3); }, 50);
}
{
class A4 { a = 1; } class B4 { b = 2; }
function use(x: A4) { return x.a; }
use(new A4());
process.on("unhandledRejection", () => {});
process.on("rejectionHandled", (p: any) => {
  if (p.kind === 1) console.log(use(p.extra as unknown as A4));
});
const pr: any = new Promise((_res, rej) => rej(1));
pr.kind = 1; pr.extra = new B4();
setTimeout(() => { pr.catch(() => {}); }, 10);
}

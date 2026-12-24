// open: 8:1, 8:61, 9:30, 10:9, 14:17, 17:9, 25:9, 33:46, 40:1, 46:98, 53:32, 53:124
// What a promise is settled with by odd means: `Promise.try` with more arguments than five, a thenable whose `then` was
// replaced by a number, a `catch` that passes the value on, `Promise` as a value, what the function that rejects returns
// and throws, and that function given to a thenable's `then`.
{
class A1 { a = "a"; } class B1 { b = "b"; }
const xs: any[] = [0, 0, 0, 0, 0, new B1()];
function sixth(_a: any, _b: any, _c: any, _d: any, _e: any, f: A1): A1 { return f; }
const p = Promise.try(sixth, ...xs);
p.then((v) => console.log(v));
}
{
class A2 { a = "a"; }
class T2 { then(ok: (v: A2) => void): void { ok(new A2()); } }
async function main(): Promise<void> {
  const t: any = new T2(); t.then = 5;
  const x: A2 = await t;
  console.log(x);
}
main();
}
{
class A3 { a = "a"; } class B3 { b = "b"; }
async function main(): Promise<void> {
  const v: A3 = await Promise.resolve(new B3() as any).catch(() => new A3());
  console.log(v);
}
main();
}
{
class A4 { a = "a"; } class B4 { b = "b"; }
const P = Promise;
async function main(): Promise<void> { const x: A4 = await P.resolve(new B4() as any); console.log(x); }
main();
}
{
class A5 { a = "a"; } class B5 { b = "b"; }
let rej: any;
new Promise((_ok, no) => { rej = no; }).catch(() => 0);
function pick(v: unknown): A5 { if (v === undefined) return new B5() as any; return new A5(); }
console.log(pick(rej(1)), pick(1));
}
{
class A6 { a = "a"; } class C6 { c = "c"; } class B6 { c: any = new C6(); }
async function main(): Promise<void> {
  try { await new Promise((_ok, no) => no(new B6())); } catch (e) { if (e instanceof B6) { const x: A6 = e.c; console.log(x); } }
}
main();
}
{
class A7 { a = "a"; } class C7 { c = "c"; } class B7 { c: any = new C7(); }
async function main(): Promise<void> {
  try { await { then(_ok: any, no: (e: any) => void): void { no(new B7()); } }; } catch (e) { if (e instanceof B7) { const x: A7 = e.c; console.log(x); } }
}
main();
}
// in part: 32:7, 33:60

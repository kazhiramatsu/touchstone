// open: 6:27, 7:46, 10:11
// What no module of the program's can be comes from outside, or the promise is rejected.
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; } class E { e = 5; }
const nowhere = "nobody:knows";
async function main(k: { p: C | D }): Promise<void> {
  try { const m: any = 1, x: A = (await import(nowhere)).it; console.log(m, x); } catch (e) { console.log(e instanceof Error); }
  await import(nowhere).then((m: any) => 1, (x: B) => { console.log(x !== undefined); });
  if (k.p instanceof C) {
    try { await import(nowhere); } catch { }
    const y: C = k.p; console.log(y);
  }
}
const k = { p: new C() as C | D }; void main(k); k.p = new D();

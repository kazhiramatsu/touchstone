// open: 20:138, 21:170, 22:153, 23:162, 24:135, 25:75, 28:78, 28:94, 28:115, 29:97, 32:59, 32:69, 37:77, 38:85, 40:70, 40:80
// in part: 28:85, 28:101, 28:122
// `DisposableStack`, `AsyncDisposableStack` and `SuppressedError`: each thing goes to its own function, when the stack is disposed of, and with
// it what the program knew of anything that the function may change.
class A { a = 1; }
class B { b = 1; }
class T { t = 1; }
class R1 { mine = new A(); [Symbol.dispose](): void { const x: A = this.mine, y: R1 = this; see(x); see(y instanceof R1); } }
class R2 { mine = new B(); async [Symbol.asyncDispose](): Promise<void> { const x: B = this.mine; see(x); } }
const seen: string[] = [];
const see = (x: unknown): void => { seen.push(x === undefined ? "nothing" : x instanceof A ? "A" : x instanceof B ? "B" : x instanceof T ? "T" : typeof x); };
class Box { item: T | undefined = new T(); }
{
  const s = new DisposableStack(), r: R1 = s.use(new R1()), a: A = s.adopt(new A(), (v) => { const x: A = v; see(x); }), b: B = s.adopt(new B(), (v) => { const x: B = v; see(x); });
  s.defer(function (this: unknown, ...xs: any[]) { const none: undefined = this as any, no: undefined = xs[0]; see(none); see(no); }); see(r); see(a); see(b);
  const nothing: null = s.use(null), was: boolean = s.disposed; see(nothing); see(was);
  const next: DisposableStack = s.move(), un: void = next.dispose(); see(un); next[Symbol.dispose](); s.dispose();
}
// what is known goes when the stack is disposed of, and not when the function is handed over
{ const x = new Box(), s = new DisposableStack(); s.defer(() => { x.item = undefined; }); if (x.item !== undefined) { s.dispose(); const t: T = x.item; see(t); } }
{ const x = new Box(), s = new DisposableStack(); s.adopt(x, (y) => { y.item = undefined; }); const m = s.move(); if (x.item !== undefined) { m[Symbol.dispose](); const t: T = x.item; see(t); } }
{ const x = new Box(), s = new DisposableStack(); s.use({ [Symbol.dispose]() { x.item = undefined; } }); if (x.item !== undefined) { s.dispose(); const t: T = x.item; see(t); } }
{ const x = new Box(), s = new DisposableStack(); if (x.item !== undefined) { s.use({ get [Symbol.dispose]() { x.item = undefined; return () => { }; } }); const t: T = x.item; see(t); } s.dispose(); }
{ const x = new Box(); if (x.item !== undefined) { { using s = new DisposableStack(); s.defer(() => { x.item = undefined; }); } const t: T = x.item; see(t); } }
{ const s = new DisposableStack(); s.use({ get [Symbol.dispose]() { const x: B = new A() as any; see(x); return () => { }; } }); }       // (which nobody disposes of)
// what is thrown on the way
{ const s = new DisposableStack(); s.defer(() => { throw new A(); }); s.defer(() => { throw new B(); });
  try { s.dispose(); } catch (e) { if (e instanceof SuppressedError) { const x: A = e.error, y: B = e.suppressed, z: B = e.error; see(x); see(y); see(z); } } }
{ const e = new SuppressedError(new A(), new B(), "both"), x: A = e.error, y: B = e.suppressed, z: A = e.suppressed, m: string = e.message; see(x); see(y); see(z); see(m); see(e instanceof Error); }
{ const e = SuppressedError(1, 2), x: number = e.error, m: string = e.message; see(x); see(m); }
class Mine extends DisposableStack { own = new A(); override dispose(): void { see(this.own); super.dispose(); } }
{ const s = new Mine(); s.defer(() => { see(1); }); const m: Mine = s.move() as Mine; see(m instanceof Mine); s.dispose(); }
// and the one that waits
async function main(): Promise<void> {
  const s = new AsyncDisposableStack(), x = new Box(); s.use(new R2()); s.use(new R1());
  s.adopt(new A(), async (v) => { const y: A = v; see(y); }); s.defer(async () => { x.item = undefined; });
  s.use({ [Symbol.asyncDispose]() { return { then(ok: any, no: any) { const f: undefined = ok; see(typeof f); ok(); } } as any; } });
  if (x.item !== undefined) { const n: void = await s.disposeAsync(); see(n); const t: T = x.item; see(t); }
  const late = new AsyncDisposableStack(), moved: AsyncDisposableStack = late.move(); moved.defer(() => Promise.reject(new B()));
  try { await moved[Symbol.asyncDispose](); } catch (e: any) { const w: A = e, no: undefined = e.suppressed; see(w); see(no); }
  { await using t = new AsyncDisposableStack(); t.defer(() => { x.item = new T(); }); }
  console.log(seen.join());
}
main();

// open: 4:80, 9:122, 13:102, 13:131, 15:60, 16:49, 17:82, 20:72, 22:84, 25:108
// What `using` declares is asked for its `[Symbol.dispose]` at the end of the block, `await using` for its `[Symbol.asyncDispose]` first.
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; } class E { e = 5; } class F { f = 6; } class G { g = 7; } class H { h = 8; }
class Held { constructor(readonly v: any) { } [Symbol.dispose](): void { const x: A = this.v; console.log(x); } }
{ using one = new Held(new A()), none = null; console.log(one.v, none); }
for (using each of [new Held(new B())]) console.log(each.v);
class Kept { p: C | D = new C(); }
function inside(k: Kept): void { using _r = { [Symbol.dispose]() { k.p = new D(); } }; if (k.p instanceof C) { const x: C = k.p; console.log(x); } }
function behind(k: Kept): void { if (k.p instanceof C) { { using _r = { [Symbol.dispose]() { k.p = new D(); } }; } const x: C = k.p; console.log(x); } }
inside(new Kept()); behind(new Kept());
// What is thrown there comes with what was being thrown.
const thrower = (v: any): Disposable => ({ [Symbol.dispose]() { throw v; } });
try { using _r = thrower(new E()); throw new F(); } catch (e: any) { if (e instanceof Error) { const x: E | F = (e as any).error, y: E = (e as any).suppressed; console.log(x, y); } }
async function waits(): Promise<void> {
  await using _r = { async [Symbol.asyncDispose]() { const x: G = new H() as any; console.log(x); return; } };
  await using _s = { [Symbol.dispose]() { const x: H = new G() as any; console.log(x); } };
  for (await using _t of [{ [Symbol.asyncDispose]: () => ({ then(f: any) { const x: B = new A() as any; console.log(x); f(); } }) } as any]) { }
}
// A generator is ended by it.
function* ends(): Generator<number> { try { yield 1; } finally { const x: D = new C() as any; console.log(x); } }
{ using g = ends(); g.next(); }
async function* later(): AsyncGenerator<number> { try { yield 1; } finally { const x: F = new E() as any; console.log(x); } }
async function ended(): Promise<void> { { await using g = later(); await g.next(); } const x: B = (await (later() as any)[Symbol.asyncDispose]()) ?? new B(); console.log(x); }
// Others run while it is waited for, be there nothing to let go.
async function pause(k: Kept): Promise<void> { if (k.p instanceof C) { { await using _none = null; } const x: C = k.p; console.log(x); } }
void waits().then(ended).then(() => { const k = new Kept(), p = pause(k); k.p = new D(); return p; });
// in part: 12:17, 13:13, 21:21

// open: 11:9, 11:51, 11:89, 11:99, 12:9, 13:84, 13:115, 14:9, 14:34, 14:44, 14:104, 15:9, 15:86, 16:9, 16:95, 17:9, 17:79, 17:126, 18:9, 19:60, 19:72, 20:9, 22:9, 22:30, 22:61, 25:9, 25:101, 27:9, 28:11, 28:20, 28:84, 28:121, 36:84, 40:7, 40:41
// What an async function returns, what `await` comes out as, what `then`, `catch` and `finally` give on, and what may happen
// while something waits.
class A { a: string = "a"; } class B { b: string = "b"; }
class S { e: A | B = new A(); }
async function one(): Promise<A> { return new A(); }
async function wrong(): Promise<A> { return new B() as any; }
const arrow = async (): Promise<A> => new A();
class M { async m(): Promise<A> { return await one(); } }
async function main(): Promise<void> {
  const a: A = await one(), b: A = await arrow(), c: A = await new M().m(); console.log(a.a, b.a, c.a);
  const w: A = await wrong(); console.log(w);
  const made = new Promise<A>((resolve) => setTimeout(() => resolve(new A()), 1)), x: A = await made; console.log(x.a);
  const on: A = await made.then((v) => v), off: A = await made.then(() => new B() as any); console.log(on.a, off);
  const both: A = await Promise.resolve(new A()).finally(() => new B()); console.log(both.a);
  const all: A[] = await Promise.all([one(), Promise.resolve(new A()), new A()]); console.log(all.length);
  const settled = await Promise.allSettled([one(), wrong()]); for (const r of settled) if (r.status === "fulfilled") { const v: A = r.value; console.log(v); }
  const first: A = await Promise.race([one(), wrong()]); console.log(first);
  try { await Promise.reject(new B()); } catch (e) { const caught: A = e as A; console.log(caught); }
  const back: A = await Promise.reject(new B()).catch((e: any) => e); console.log(back);
  // a thenable is asked for what it hands over, and one whose `then` is no function is its own value
  const th: A = await { then(ok: (v: A) => void): void { ok(new B() as any); } }; console.log(th);
  const plain: any = await { then: 5 }; console.log(typeof plain);
  // a promise settled by a promise gives what that gives; one with a `then` of its own that is none is its own value
  const deep: A = await new Promise<A>((resolve) => resolve(Promise.resolve(new A()))); console.log(deep.a);
  const odd: any = Promise.resolve(new A()); odd.then = undefined;
  const itself: A = await Promise.resolve(1).then(() => odd); console.log(itself);
  const { promise, resolve } = Promise.withResolvers<A>(); resolve(new A()); const kept: A = await promise; console.log(kept.a);
  const tried: A = await Promise.try(() => new A()); console.log(tried.a);
  const p1 = Promise.resolve(new A()), p2 = Promise.resolve(p1); console.log(p1 === p2);
  const odd2: Odd = await new Odd(), none: A | undefined = await (async (): Promise<A | undefined> => undefined)(); console.log(odd2.then, none);
}
class Odd { then: any = 5; }
// what was tested before an `await` may have changed behind it
const s = new S();
async function waits(t: S): Promise<void> { if (t.e instanceof A) { await 0; const x: A = t.e; console.log(x); } }
async function swaps(t: S): Promise<void> { await 0; t.e = new B(); }
async function keeps(t: S): Promise<void> { if (t.e instanceof A) { const x: A = t.e; console.log(x.a); await 0; } }
main(); waits(s); swaps(s); keeps(new S());
const top: A = await one(); console.log(top.a);

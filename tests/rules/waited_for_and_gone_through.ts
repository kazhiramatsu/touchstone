// open: 11:9, 16:9, 16:42, 19:9, 20:9, 23:87, 23:122, 27:9, 28:62, 28:98, 32:46, 32:88
// in part: 16:23, 17:203, 28:76, 32:20, 32:30, 32:65, 32:95
// What an async function gives that returns on every way, what `yield*` comes out as, and what an iterator that ends gives last.
class A { a = "a"; } class B { b = "b"; }
async function always(c: boolean): Promise<A> { if (c) return new A(); else throw new Error("no"); }
async function sometimes(c: boolean): Promise<A | undefined> { if (c) return new A(); return; }
async function falls(c: boolean): Promise<A> { if (c) return new A(); return undefined as any; }
async function off(c: boolean): Promise<void> { if (c) return; }
async function kinds(k: "a" | "b"): Promise<A> { switch (k) { case "a": return new A(); case "b": return new A(); } }
{ const x: A = await always(true), y: A | undefined = await sometimes(false), n: undefined = (await off(false)) as undefined, k: A = await kinds("b"); console.log(x.a, y, n, k.a); }
{ const x: A = await falls(false); console.log(x); }
function* one(): Generator<number, A> { yield 1; return new A(); }
function* none(): Generator<number, void> { yield 1; }
class Own { n = 0; [Symbol.iterator](): any { return this; } next(): any { return this.n++ ? { done: true, value: new B() } : { done: false, value: new A() }; } }
function* outer(): Generator<unknown, void> {
  const a: A = yield* one(); console.log(a.a);
  const u: undefined = (yield* none()) as undefined, l: undefined = (yield* [1, 2]) as any, s: undefined = (yield* "ab") as any, m: undefined = (yield* new Map([[1, 2]])) as any, t: undefined = (yield* new Uint8Array(2)) as any; console.log(u, l, s, m, t);
  const o: B = yield* new Own(); console.log(o.b);
  const w: A = yield* new Own(); console.log(w);
  const p: A = (yield* new Set([new A()])) as any; console.log(p);
}
console.log([...outer()].length);
{ const o = new Own(); for (const x of o) { const y: A = x; console.log(y.a); } const z: B = o.next().value; console.log(z.b); }
class Later { n = 0; [Symbol.asyncIterator](): any { return this; } async next(): Promise<any> { return this.n++ ? { done: true, value: new B() } : { done: false, value: new A() }; } }
async function* waits(): AsyncGenerator<unknown, void> {
  const o: B = yield* new Later(); console.log(o.b);
  const w: A = yield* new Later(); console.log(w);
  const l: undefined = (yield* [Promise.resolve(1)]) as any, a: A = yield* one(); console.log(l, a.a);
}
for await (const x of waits()) console.log(typeof x);
for await (const x of new Later()) { const y: A = x; console.log(y.a); }
{ const g = one(); g.next(); g.next(); const r: A | undefined = g.next().value as any, q: A = g.next().value as any; console.log(r, q); }
export {};

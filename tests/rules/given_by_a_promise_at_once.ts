export {};
// A promise calls what it is made with at once: what that stores is there when the promise is.
type Deferred<T> = { promise: Promise<T>; resolve: (t: T) => void; reject: (e: unknown) => void };
function deferred<T>(): Deferred<T> {
  let resolve!: (t: T) => void, reject!: (e: unknown) => void;
  const promise = new Promise<T>((a, b) => { resolve = a; reject = b; });
  return { promise, resolve, reject };
}
const a = deferred<string>();
a.resolve("a");
let go!: () => void, no!: (e: Error) => void;
const b = new Promise<void>((x, y) => (go = x, no = y));
go();
async function later(): Promise<number> {
  let done!: (n: number) => void, tries = 0;
  const p = new Promise<number>(async function (x) { done = (n) => { tries++; x(n); }; }).then((n) => n + 1);
  setTimeout(() => done(tries), 1);
  return await p;
}
async function waits(): Promise<number> { let f!: (n: number) => void; return await new Promise<number>((x) => { f = x; setTimeout(() => f(1), 1); }); }
function both() { let f!: (n: number) => void; return { n: 1, all: [new Promise<number>((x) => { f = x; })], f }; }
const c = both();
c.f(1);
class Kept { readonly p: Promise<number>; readonly f: (n: number) => void; constructor(p: Promise<number>, f: (n: number) => void) { this.p = p; this.f = f; } }
function kept(): Kept { let f!: (n: number) => void; return new Kept(new Promise<number>((x) => { f = x; }), f); }
const d = kept();
d.f(2);
class Made<T> {
  resolve!: (t: T) => void; #reject!: (e: unknown) => void; done = false;
  readonly promise: Promise<T>;
  constructor() { this.promise = new Promise<T>((x, y) => { this.resolve = (t) => { this.done = true; x(t); }; this.#reject = y; }); }
  fail(e: unknown): void { this.#reject(e); }
}
const e = new Made<string>();
e.resolve("e");
class Begun { resolve!: (n: number) => void; readonly promise = new Promise<number>((x) => { this.resolve = x; }); }
const f = new Begun();
f.resolve(6);
console.log(typeof no);
Promise.all([a.promise, b, later(), waits(), c.all[0]!, d.p, e.promise, f.promise]).then((all) => console.log(all.length));

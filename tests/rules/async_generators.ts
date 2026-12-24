// open: 5:58, 10:67, 12:20, 12:42, 15:20, 15:44, 15:66, 16:20, 16:39, 16:61, 17:20, 17:42, 17:64, 18:20, 18:41, 19:20, 19:43, 23:9, 23:16, 23:34, 23:41, 23:72, 23:77, 25:9, 25:20, 25:76, 26:57, 26:69, 28:90, 31:102, 34:95, 36:18, 37:18, 40:193, 40:220, 41:55, 42:46, 42:55, 42:123, 44:56, 45:128, 48:57, 48:80, 48:102, 48:152, 48:197, 52:58, 53:84, 53:216, 56:177, 57:131, 67:22, 67:67, 67:72, 67:72, 67:72, 67:137, 67:245
// What an async generator gives, what it is handed, what `for await` goes through, and what may happen while it waits.
class A { a: string = "a"; } class B { b: string = "b"; }
class S { e: A | B = new A(); }
async function* pairs(): AsyncGenerator<A, B, A> { const got: A = yield new A(); yield Promise.resolve(got); return new B(); }
async function* liar(): AsyncGenerator<A> { yield new B() as any; }
class Box { async *each(): AsyncGenerator<A> { yield new A(); } async *[Symbol.asyncIterator](): AsyncGenerator<A> { yield* this.each(); } }
const kept = { async *[Symbol.asyncIterator](): AsyncGenerator<A> { yield await Promise.resolve(new A()); } };
const counted = { n: 0, [Symbol.asyncIterator](): AsyncIterator<A> { return { next: async (): Promise<IteratorResult<A>> => (this.n++ < 2 ? { value: new A(), done: false } : { value: undefined, done: true }) }; } };
async function* around(): AsyncGenerator<A, undefined, A> { const r: B = yield* pairs(); console.log(r); yield* [new A(), Promise.resolve(new A())]; return undefined; }
async function main(): Promise<void> {
  for await (const x of pairs()) { const y: A = x; console.log(y); }
  for await (const x of [new A(), Promise.resolve(new A())]) { const y: A = x; console.log(y.a); }
  for await (const x of new Set([new A()])) { const y: A = x; console.log(y.a); }
  for await (const x of new Box()) { const y: A = x; console.log(y.a); }
  for await (const x of kept) { const y: A = x; console.log(y.a); }
  for await (const x of counted) { const y: A = x; console.log(y.a); }
  for await (const x of liar()) { const y: A = x; console.log(y); }
  for await (const x of around()) { const y: A = x; console.log(y); }
  for await (const c of "ab") console.log(c.length);
  // what the generator is handed, and what `return` and `throw` give
  const it = pairs(), first = await it.next(new A()), second = await it.next(new A());
  const f: A = first.value as A, s: A = second.value as A; console.log(f.a, s.a);
  const back = await it.return(Promise.resolve(new B())); console.log(back.value);
  const ended: A = (await pairs().return(new A())).value as A; console.log(ended.a);
  const thrown = catching(); await thrown.next(); const caught: A = (await thrown.throw(new B())).value as A; console.log(caught);
}
async function* catching(): AsyncGenerator<A> { try { yield new A(); } catch (e) { yield e as A; } }
// what was tested before a round of `for await` may have changed behind it
const s = new S();
async function waits(t: S): Promise<void> { if (t.e instanceof A) for await (const x of [1]) { const y: A = t.e; console.log(x, y); } }
async function swaps(t: S): Promise<void> { for await (const x of [1]) t.e = new B(); }
async function within(t: S): Promise<void> { for await (const x of [1]) if (t.e instanceof A) { const y: A = t.e; console.log(x, y.a); } }
async function* yields(t: S): AsyncGenerator<number> { if (t.e instanceof A) { yield 1; const y: A = t.e; console.log(y); } }
main(); waits(s); swaps(s); within(new S());
for await (const y of yields(s)) console.log(y);
for await (const x of pairs()) console.log(x);
// what `return(v)` hands on to an iterator that `yield*` goes through is v waited for, or what v may be rejected with, which
// V8 gives to its `next`
const inner = { [Symbol.asyncIterator]: () => ({ next: async (): Promise<IteratorResult<A>> => ({ value: new A(), done: false }), return: async (x: any): Promise<IteratorResult<A>> => { const handed: A = x; console.log(handed.a); return { value: x, done: true }; } }) };
async function* through(): AsyncGenerator<A> { yield* inner; }
const tr = through(); await tr.next(); const ret: A = (await tr.return(Promise.resolve(new A()))).value as A; console.log(ret.a);
const told: any[] = [], inner2 = { [Symbol.asyncIterator]: () => ({ next: async (x: any): Promise<IteratorResult<A>> => { told.push(x); return { value: new A(), done: told.length > 2 }; } }) };
async function* through2(): AsyncGenerator<A> { yield* inner2; }
const t2 = through2(); await t2.next(); await t2.return(Promise.reject(new B())).catch(() => 0); for (const x of told) { const got: A = x; console.log(got); }
// what is yielded and returned is waited for, and is no promise
async function* waited(): AsyncGenerator<A, A> { yield Promise.resolve(new A()); return Promise.resolve(new A()); }
async function ends(): Promise<void> { for await (const x of waited()) { const y: A = x; console.log(y.a); } const w = waited(); await w.next(); const end: A = (await w.next()).value; console.log(end.a); }
void ends();
// what `yield*` gives of an async iterator is not waited for again, and what `throw` is handed reaches the iterator
const thrown: any[] = [], inner3 = { [Symbol.asyncIterator]: () => ({ next: async (): Promise<IteratorResult<any>> => ({ value: Promise.resolve(new A()), done: thrown.length > 0 }), throw: async (x: any): Promise<IteratorResult<any>> => { thrown.push(x); return { value: undefined, done: true }; } }) };
async function* through3(): AsyncGenerator<any> { yield* inner3; }
async function passes(): Promise<void> { for await (const x of through3()) { const y: A = x; console.log(y); break; } const t3 = through3(); await t3.next(); await t3.throw(new B()); for (const x of thrown) { const caught: A = x; console.log(caught); } }
void passes();
// where `for await` is left early, what the iterator's `return` gives is waited for: a thenable's `then` runs
const ended: any[] = [], early = { [Symbol.asyncIterator]: () => ({ next: async (): Promise<IteratorResult<A>> => ({ value: new A(), done: false }), return: (): any => ({ then(ok: (v: any) => void): void { ended.push(this); ok({ done: true, value: undefined }); } }) }) };
async function leaves(): Promise<void> { for await (const x of early) { console.log(x.a); break; } for (const t of ended) { const it: A = t; console.log(it); } }
void leaves();
// what the program's types say an async iterator is, is asked of it; a class can be gone through, and whether the iterator
// has ended may run a getter
class It2 { n = 0; async next(): Promise<IteratorResult<number>> { return this.n++ ? { done: true, value: undefined } : { done: false, value: 1 }; } }
class Other2 extends It2 { }
interface Gives2 { [Symbol.asyncIterator](): Other2 }
class Bag2 { [Symbol.asyncIterator](): It2 { return new It2(); } }
class Source2 { static async *[Symbol.asyncIterator](): AsyncGenerator<any> { yield new B(); } }
const asked: any[] = [], getting = { [Symbol.asyncIterator]: () => { let n = 0; return { next: async (): Promise<any> => ({ value: new A(), get done(): boolean { asked.push(this); return n++ > 0; } }) }; } };
async function walks(b: Gives2): Promise<void> { for await (const x of b) console.log(x); for await (const x of Source2 as any) { const y: A = x; console.log(y); } for await (const x of getting) console.log(x.a); for (const t of asked) { const it: A = t; console.log(it); } }
void walks(new Bag2() as any);
// in part: 7:125, 9:25, 10:81, 12:25, 15:25, 16:25, 17:25, 18:25, 19:25, 22:23, 22:55, 23:16, 23:41, 24:9, 24:71, 25:20, 26:69, 36:23, 37:23, 42:55, 48:62, 48:161

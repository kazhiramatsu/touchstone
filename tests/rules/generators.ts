// open: 4:46, 4:79, 5:12, 5:37, 6:32, 6:52, 6:79, 8:49, 8:85, 9:36, 9:46, 10:7, 10:29, 12:51, 13:12, 13:34, 18:34, 18:56, 19:81, 23:12, 23:41, 23:58, 23:59, 23:62, 23:100, 24:71, 29:42, 29:65, 32:40, 32:102, 35:60
// What a generator yields, returns and is handed by `next`, and what may happen while it waits.
class A { a: string = "a"; } class B { b: string = "b"; }
function* some(): Generator<A, A, A> { const got = yield new A(); console.log(got?.a); yield new A(); return new A(); }
for (const x of some()) console.log(x.a);
const it = some(); console.log(it.next().value?.a, it.next(new A()).value?.a, it.next().value?.a, it.next().done);
// what goes in by `next` and by `return` comes out, and so does what a `yield*` is given
function* wrong(): Generator<A, A, any> { const got: A = yield new A(); console.log(got.a); return got; }
const w = wrong(); w.next(); const back: A = w.next(new B()).value as A; console.log(back);
const r: A = wrong().return(new B() as any).value; console.log(r);
function* inner(): Generator<A | B, B> { yield new A(); return new B(); }
function* outer(): Generator<A | B, void> { const last: A = (yield* inner()) as any; console.log(last); yield* [new A(), new B()]; }
for (const x of outer()) { const y: A = x as any; console.log(y); }
// a generator's code runs while somebody waits for it, and a test is not what it was after a yield
class S { e: A | B = new A(); }
const s = new S();
function* turns(): Generator<number> { yield 1; s.e = new B(); yield 2; }
if (s.e instanceof A) for (const n of turns()) { const x: A = s.e; console.log(n, x); }
function* inside(t: S): Generator<A> { if (t.e instanceof A) { yield t.e; const x: A = t.e; console.log(x); } }
const s2 = new S(), i2 = inside(s2); i2.next(); s2.e = new B(); i2.next();
// methods, an object's methods, and one that is never asked for more
class List { items: A[] = [new A()]; *[Symbol.iterator](): Generator<A> { yield* this.items; } *pairs(): Generator<[A, number]> { let i = 0; for (const x of this.items) yield [x, i++]; } }
for (const x of new List()) console.log(x.a); for (const [x, i] of new List().pairs()) console.log(x.a, i);
const lit = { *each(): Generator<A> { yield new A(); } }; console.log([...lit.each()].length);
function* never(): Generator<A> { yield new B() as any; } const n = never(); console.log(typeof n.next);
// what `return(v)` is handed a `finally` that yields leaves to the next `next`; what `yield*` goes through gives its results as
// they are, and is handed what `throw` is
function* tries(): Generator<A, A, any> { try { yield new A(); } finally { yield new A(); } return new A(); }
const tr = tries(); tr.next(); tr.return(new B() as any); const late: A = tr.next().value; console.log(late);
class Th { got: any; n = 0; next(): any { return { done: this.n++ > 0, value: new A(), extra: new B() }; } throw(v: any): any { this.got = v; return { done: true, value: undefined }; } [Symbol.iterator](): any { return this; } }
function* through(t: Th): Generator<A, void, any> { yield* t; }
const th = new Th(), tg = through(th), first: A = (tg.next() as any).extra; tg.throw(new B()); const caught: A = th.got; console.log(first, caught);
// made before the test, and resumed after it
const s3 = new S(), early = (function* (t: S): Generator<number> { yield 1; t.e = new B(); yield 2; })(s3);
if (s3.e instanceof A) { early.next(); early.next(); const x: A = s3.e; console.log(x); }
// in part: 5:17, 6:32, 6:52, 6:79, 6:99, 9:20, 9:46, 10:14, 12:69, 13:17, 18:39, 20:38, 20:65, 23:17, 23:68, 24:75, 29:21, 29:32, 29:75, 32:52, 32:77, 35:26, 35:40

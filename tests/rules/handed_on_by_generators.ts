// open: 9:7, 16:7, 20:96, 28:13, 28:52, 28:52, 29:12
// What a generator hands on to an iterator that its `yield*` goes through, what `next(v)` and `return(v)` are handed; what
// `throw(e)` throws inside of it; and what the program's types ask of that iterator.
{
class A1 { a = "a"; } class B1 { b = "b"; }
class Th1 { got: any; n = 0; next(v: any): any { if (this.n++ > 0) this.got = v; return { done: this.n > 2, value: new A1() }; } [Symbol.iterator](): any { return this; } }
function* through(t: Th1): Generator<A1, void, any> { yield* t; }
const th = new Th1(), tg = through(th); tg.next(); tg.next(new B1());
const caught: A1 = th.got; console.log(caught);
}
{
class A2 { a = "a"; } class B2 { b = "b"; }
class Th2 { got: any; next(): any { return { done: false, value: 1 }; } return(v: any): any { this.got = v; return { done: true, value: v }; } [Symbol.iterator](): any { return this; } }
function* through(t: Th2): Generator<any, any, any> { yield* t; }
const th = new Th2(), g = through(th); g.next(); g.return(new B2());
const got: A2 = th.got; console.log(got);
}
{
class A3 { a = "a"; } class C3 { c = "c"; } class B3 { c: any = new C3(); }
function* gen(): Generator<number> { try { yield 1; } catch (e) { if (e instanceof B3) { const x: A3 = e.c; console.log(x); } } }
const g = gen(); g.next(); g.throw(new B3());
}
{
class It4 { n = 0; next(): IteratorResult<number> { return this.n++ ? { done: true, value: undefined } : { done: false, value: 1 }; } }
class Other4 extends It4 { }
interface Gives4 { [Symbol.iterator](): Other4 }
class Bag4 { [Symbol.iterator](): It4 { return new It4(); } }
function* g(b: Gives4): Generator<number> { yield* b; }
for (const x of g(new Bag4() as any)) console.log(x);
}
// in part: 8:41, 8:52, 21:18, 21:28, 29:17

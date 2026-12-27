// open: 11:34, 12:14, 12:18, 12:21, 12:50, 12:60, 13:14, 13:18, 13:21, 13:50, 13:60, 14:5, 14:5, 14:8, 14:9, 16:55, 17:20, 17:50, 18:1, 18:16, 19:25, 27:83, 28:115, 29:57
// in part: 9:62, 10:75, 11:18, 11:47, 25:63, 26:79, 27:19, 27:35, 27:40, 27:57, 27:108, 28:61, 28:89, 28:140, 29:70
// Places at which undefined, or something else, arrives by a way that is seldom taken: what `return` of an iterator behind `yield*` gives, what a
// rest parameter that is a pattern has not got, what `super` has not under a name that is made, and what a `switch` without a `default` leaves.
class A { n = 1; }
const seen: unknown[] = [];
const odd = (): any => { let k = 0; return { [Symbol.iterator]() { return this; }, next: () => ({ done: k++ > 2, value: k }), return: () => ({ done: true, value: "odd" }) }; };
const oddly = (): any => { let k = 0; return { [Symbol.asyncIterator]() { return this; }, next: async () => ({ done: k++ > 2, value: k }), return: async () => ({ done: true, value: "odd" }) }; };
function* gen(): Generator<number, number, unknown> { yield* odd() as Iterable<number>; return 1; }
async function* later(): AsyncGenerator<number, number, unknown> { yield* oddly() as AsyncIterable<number>; return 1; }
const g = gen(); g.next(); const g1: number = g.return(2).value; seen.push(g1);
const two = (...[p, q]: [A, A]): void => { const r: A = p, s: A = q; seen.push(r, s); };
const all = (...[p, q]: [A, A]): void => { const r: A = p, s: A = q; seen.push(r, s); };
two(...([new A()] as any as [A, A])); all(new A(), new A());
class B { x(): number { return 1; } }
class D extends B { by(k: string): any { return super[k as "x"]; } }
const d = new D(), x1: () => number = d.by("x"), x2: {} = d.by("y"); seen.push(typeof x1, x2);
function which(k: 1 | 2): A { switch (k) { case 1: return new A(); case 2: return new A(); } }
const w1: A = which(1), w2: A = which(3 as any); seen.push(w1, w2);
function also(k: 1 | 2): A { switch (k) { case 1: return new A(); case 2: return new A(); } }
const v1: A = also(1), v2: A = also(2); seen.push(v1, v2);
// (what the generator makes of that is another object than the iterator has given: its `done` is true)
const ends = (): any => { let k = 0; return { [Symbol.iterator]() { return this; }, next: () => ({ done: k++ > 2, value: k }), return: () => ({ done: 1, value: "odd" }) }; };
const endsLater = (): any => { let k = 0; return { [Symbol.asyncIterator]() { return this; }, next: async () => ({ done: k++ > 2, value: k }), return: async () => ({ done: 1, value: "odd" }) }; };
function* most(): Generator<number, number, unknown> { yield* ends() as Iterable<number>; return 1; }
async function* mostLater(): AsyncGenerator<number, number, unknown> { yield* endsLater() as AsyncIterable<number>; return 1; }
const e = most(); e.next(); const e1 = e.return(2); if (e1.done === true) { const e2: number | undefined = e1.value; seen.push(e2); }
(async () => { const f = mostLater(); await f.next(); const f1 = await f.return(2); if (f1.done === true) { const f2: number | undefined = f1.value; seen.push(f2); } })();
(async () => { const h = later(); await h.next(); const h1: number = (await h.return(2)).value; seen.push(h1); console.log(seen); })();

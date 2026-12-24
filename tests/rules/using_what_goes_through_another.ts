// open: 4:7, 4:90, 5:9, 6:113, 13:112
// An iterator that goes through another ends that when it lets go.
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; }
const through = Iterator.from({ next: () => ({ done: true, value: 1 }), return() { const x: B = new C() as any; console.log(x); return {}; } } as any);
{ using _it = through; }
const under: any = { [Symbol.asyncIterator]: () => ({ next: () => ({ done: false, value: 1 }), return() { const x: C = new D() as any; console.log(x); return { done: true }; } }) };
async function* over(): AsyncGenerator<any> { yield* under; }
async function last(): Promise<void> { await using g = over(); await g.next(); }
void last();
// So does a generator, and what it does then happens there.
class Kept { p: B | C = new B(); }
function* changes(k: Kept): Generator<number> { try { yield 1; } finally { k.p = new C(); } }
function ends(k: Kept): void { const g = changes(k); g.next(); if (k.p instanceof B) { { using _g = g; } const x: B = k.p; console.log(x); } }
ends(new Kept());
// in part: 13:54

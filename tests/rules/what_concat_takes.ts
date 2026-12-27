// open: 13:7, 14:7, 14:20, 14:37, 15:7, 16:7
// The library's `ConcatArray<T>` is what `concat` takes: an array of these, and where they are numbers an array of numbers too.
class A { a = 1; }
class B { b = 2; }

const both: A[] = [new A()].concat([new A()], new A(), [new A(), new A()]);
for (const x of both) console.log(x.a);
const one: ConcatArray<A> = both;
console.log(one.length, one.slice(0, 1), one.join());
const bytes: ConcatArray<number> = new Uint8Array(2);
console.log([1].concat([2]), bytes);

const wrong: ConcatArray<A> = [new B()] as any;
const holds: A[] = [new A()].concat([undefined as any]);
const texts: ConcatArray<string> = new Uint8Array(2) as any;
const none: ConcatArray<A> = { length: 0 } as any;
console.log(wrong, holds, texts, none);

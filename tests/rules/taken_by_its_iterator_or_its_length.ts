// open: 15:12, 15:17, 17:12, 17:17, 19:12, 19:17, 21:12, 21:17, 27:9
// `Array.from` takes what an iterator gives, and only of what has none what stands under the indices, as many as its `length`
// says: one of those need not be there. An array has one, and it gives undefined for a hole.
class A { a = 1; }

for (const x of Array.from([new A()])) console.log(x.a);
for (const x of Array.from(new Set([new A()]))) console.log(x.a);
for (const x of Array.from(new Map([["a", new A()]]).values())) console.log(x.a);
for (const x of Array.from("ab")) console.log(x.length);
class Gives { *[Symbol.iterator](): Generator<A> { yield new A(); } }
for (const x of Array.from(new Gives())) console.log(x.a);

const holes: any[] = [new A()];
holes.length = 2;
for (const x of Array.from<A>(holes)) console.log(x);
const like: any = { length: 2, 0: new A() };
for (const x of Array.from<A>(like)) console.log(x);
class Never { [Symbol.iterator]: any = undefined; length = 2; 0 = new A(); }
for (const x of Array.from<A>(new Never() as any)) console.log(x);
class NeverEither { get [Symbol.iterator](): any { return null; } length = 1; }
for (const x of Array.from<A>(new NeverEither() as any)) console.log(x);

// (what says how many there are may be the program's)
let asked: any = new A();
const counted = { get length(): any { return { valueOf(): number { asked = 1; return 0; } }; } };
console.log(Array.from(counted as any));
{ const x: A = asked; console.log(x); }

// no rule: 5:16, 6:38, 7:20, 8:30, 9:9, 10:13
// Who makes something of an array, a promise or a buffer asks its constructor for this, and the names of these symbols are followed
// nowhere but where the program has them for variables.
class A { a = 1; }
class B { get [Symbol.species](): any { return A; } }
const o: any = { [String(1)]: 1 }; o[Symbol.species] = A;
const asked: any = Symbol.species;
const asyncIterator: any = { asyncIterator: 1 };
o.k = { asyncIterator };
console.log((Symbol("s") as any).constructor.dispose, asked, new B());

// open: 6:1, 6:1
// in part: 13:7
// as a library
// And what is read by one may be what the module has put under one of the language's.
const list: any = { *[Symbol.iterator]() { yield "a"; } };
export function read(key: symbol): undefined { return list[key]; }

// (that says nothing of `instanceof`: nothing is stored under one)
class Dog { name = "Rex"; }
export function instance(what: unknown): string { if (what instanceof Dog) { const name: string = what.name; return name; } return ""; }

// What the module makes itself is none of these.
const own = Symbol("own");
export function kept(): string { const o: any = { *[Symbol.iterator]() { yield "a"; } }; o[own] = 1; for (const x of o) { const text: string = x; return text; } return ""; }
// nobody calls: 5:22, 9:1

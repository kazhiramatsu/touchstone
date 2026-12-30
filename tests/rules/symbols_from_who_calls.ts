// open: 5:1, 5:67, 7:1, 7:1, 8:1, 8:1, 9:1, 9:1, 10:1, 10:1, 10:87, 13:1, 13:1, 13:135, 13:150
// as a library
// A symbol that whoever calls the module hands over may be any of the language's: `store(Symbol.iterator)`.
function* numbers(): Generator<number> { yield 1; }
function first(from: any): string { for (const x of from) { const text: string = x; return text; } return ""; }

export function store(key: symbol): string { const o: any = { *[Symbol.iterator]() { yield "a"; } }; o[key] = numbers; return first(o); }
export function unknownStore(key: unknown): string { const o: any = { *[Symbol.iterator]() { yield "a"; } }; if (typeof key === "symbol") o[key] = numbers; return first(o); }
export function define(by: { key: symbol }): string { const o: any = { *[Symbol.iterator]() { yield "a"; } }; Object.defineProperty(o, by.key, { value: numbers }); return first(o); }
export function sum(key: symbol): string { const o: any = {}; o[key] = () => 1; const text: string = o + 1; return text; }

class Dog { name = "Rex"; }
export function instance(key: symbol): string { (Dog as any)[key] = () => true; const five: any = 5; if (five instanceof Dog) { const name: string = five.name; return name; } return ""; }
// nobody calls: 12:1

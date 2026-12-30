// open: 4:1, 4:1, 5:36, 5:63, 6:36, 6:61, 7:37, 7:63, 8:41, 8:80, 9:82, 10:37, 10:70, 10:100, 10:124, 13:43, 13:65, 13:87
// as a library
// Whoever has something makes a text and a number of it, and waits for it, whatever its type tells of: these methods they call without naming them.
interface One { a: number }
class Text implements One { a = 1; toString(): string { const s: string = text; return s; } }
class Json implements One { a = 1; toJSON(): string { const s: string = text; return s; } }
class Value implements One { a = 1; valueOf(): number { const n: number = text; return n; } }
class Primitive implements One { a = 1; [Symbol.toPrimitive](): string { const s: string = text; return s; } }
class Awaited implements One { a = 1; then(f: (x: number) => void): void { const n: number = text; f(n); } }
class Local implements One { a = 1; toLocaleString(): string { const s: string = text; return s; } other(): string { const s: string = text; return s; } }
const text: any = JSON.parse("{}");
export const all = (): One[] => [new Text(), new Json(), new Value(), new Primitive(), new Awaited(), new Local()];
export const literal = (): One => { const o = { a: 1, toString: (): string => { const s: string = text; return s; } }; return o; };
// nobody calls: 10:100

// open: 13:1, 13:1, 15:1, 15:1, 16:1, 16:1
// as a library
// What an object has under the names that the library lists of it itself, those that it does not count among them.
// in part: 7:21, 7:100
interface Bag { [key: string | symbol]: bigint }
interface Named { [key: string]: bigint }
export function all(of: Bag): bigint { let sum = 0n; for (const key of Reflect.ownKeys(of)) sum += of[key]!; return sum; }
export function named(of: Named): bigint { let sum = 0n; Object.getOwnPropertyNames(of).forEach((key) => { sum += of[key]!; }); return sum; }
export function own(): bigint { const bag: Named = { a: 1n }; let sum = 0n; for (const key of Object.getOwnPropertyNames(bag)) sum += bag[key]!; return sum; }

// (a function has a name, and a pattern its `lastIndex`)
const twice = (n: number): number => n + n;
export function ofFunction(): boolean { for (const key of Object.getOwnPropertyNames(twice)) return (twice as any)[key]; return true; }
const pattern: any = /a/;
export function ofPattern(): boolean { for (const key of Reflect.ownKeys(pattern)) return pattern[key]; return true; }
export function more(of: { a: boolean }): boolean { for (const key of Object.getOwnPropertyNames(of)) return (of as any)[key]; return true; }
// nobody calls: 12:7

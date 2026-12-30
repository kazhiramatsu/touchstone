// open: 5:45, 6:1, 6:1
// as a library
// What a caller hands over has got another prototype from the program, and with it methods of the program's.
let last: { a: string | number } | undefined;
export function put(s: Set<number>): void { Object.setPrototypeOf(s, { has(): boolean { if (last) last.a = 1; return true; } }); }
export function asked(x: { a: string | number }, s: Set<number>): string { last = x; return typeof x.a === "string" && s.has(1) ? x.a : ""; }
// (what the module has made itself may inherit from whatever it likes)
const mine = { n: 1 };
Object.setPrototypeOf(mine, { m: 2 });
export const n = (): number => mine.n;
// nobody calls: 5:72

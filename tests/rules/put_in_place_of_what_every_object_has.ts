// open: 4:1, 5:7, 5:38, 5:64, 5:103, 7:1, 7:1, 8:1, 8:1, 11:87
// as a library
// What the program itself has put there answers when they hand it back.
type L = { a: string };
const own = { a: "", toString: () => 5 as unknown as string }, asked = { a: "", hasOwnProperty: () => 5 as unknown as boolean };
export function get(which: boolean): L { return which ? own : asked; }
export function text(o: L): string { return o.toString(); }
export function has(o: L): boolean { return o.hasOwnProperty("a"); }
let cur: { v: number } | undefined;
export function clear(): void { cur = undefined; }
export function after(o: L): number { cur = { v: 1 }; if (cur) { o.toString(); return cur.v; } return 0; }

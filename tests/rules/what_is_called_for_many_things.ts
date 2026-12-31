// open: 5:104
// as a library
// What callers hand over to be called gets hold of all that it is called for, and all that it is handed.
type At = { at: number; b?: string | undefined };
export const each = (f: (this: At, x: string) => number, x: string): number => { let n = 0; for (const o of [{ at: 1 }, { at: 2, b: x }]) n += f.call(o, x); return n; };
export const either = (f: (this: At, x: string) => number, g: (this: { b?: string | undefined }, y: number | string) => number, x?: string): number => (x === undefined ? g : f).call({ at: 1, b: x }, x ?? "b");
const inside = (n: number, o: At): At => (n > 0 ? inside(n - 1, { at: n, b: `${o.b}` }) : o);
export const later = (f: (this: At) => number): number => f.call(inside(3, { at: 1 }));

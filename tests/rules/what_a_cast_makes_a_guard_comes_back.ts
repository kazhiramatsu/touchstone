// open: 6:109
// as a library
// What callers take for a guard, because a cast says so, changes something, and they hand it back.
let c: string | undefined = "c";
export const text = ((x: unknown): boolean => { c = undefined; return typeof x === "string"; }) as (x: unknown) => x is string;
export const byACast = (x: unknown, is: (x: unknown) => x is string): number => (c !== undefined && is(x) ? c.length : 0);

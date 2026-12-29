// open: 7:1, 7:1, 7:76, 8:1, 8:1, 8:81, 9:1, 9:1, 9:93, 10:1, 10:1, 10:102, 11:1, 11:1, 12:1, 12:1, 12:100, 13:1, 13:1, 13:94, 15:1, 15:1, 15:139, 16:1, 16:1, 16:141, 17:1, 17:1, 17:143, 18:23, 18:61, 18:71, 18:106, 18:133, 19:47, 20:1, 20:1, 20:103, 22:1, 22:1, 22:110
// as a library
// `every` says nothing of the elements where it did not ask for that, where it came out as false, or where the list, another list or what
// the function says has changed since.
let on = false;
const isNumber = (x: unknown): boolean => typeof x === "number";
export function some(xs: unknown[]): number[] { return xs.some(isNumber) ? xs as number[] : []; }
export function not(xs: unknown[]): number[] { return xs.every(isNumber) ? [] : xs as number[]; }
export function other(xs: unknown[], ys: unknown[]): number[] { return ys.every(isNumber) ? xs as number[] : []; }
export function wider(xs: unknown[]): number[] { return xs.every((x) => isNumber(x) || x === null) ? xs as number[] : []; }
export function lied(xs: unknown[]): number[] { return xs.every((x): x is number => on || x !== "a") ? xs : []; }
export function first(xs: unknown[]): number[] { return xs.every((x, i) => i > 0 || isNumber(x)) ? xs as number[] : []; }
export function later(xs: unknown[]): number[] { return xs.every(async (x) => isNumber(x)) ? xs as number[] : []; }
export function turn(): void { on = !on; }
export function others(xs: unknown[]): number[] { return xs.every((x) => x !== "a" && (typeof x === "string" || typeof x === "number")) ? xs as number[] : []; }
export function texts(xs: unknown[]): string[] { const is = (x: unknown): boolean => typeof x === "string"; return xs.every((x) => is(x)) ? xs as string[] : []; }
export function numbers(xs: unknown[]): number[] { const is = (x: unknown): boolean => typeof x === "number"; return xs.every((x) => is(x)) ? xs as number[] : []; }
export function there(xs: (number | null)[]): number { if (!xs.every((x) => x !== null)) return 0; const all: number[] = xs; return all.length; }
export function mine(): number { return there(["a"] as unknown[] as number[]); }
export function counted(xs: unknown[]): number[] { return xs.every((x, i) => typeof i === "number") ? xs as number[] : []; }
const hasList = (x: unknown): x is { of: unknown[] } => typeof x === "object" && x !== null && "of" in x && Array.isArray(x.of);
export function both(x: unknown): number[] { return hasList(x) && x.of.every((y) => typeof y === "string") ? x.of as number[] : []; }

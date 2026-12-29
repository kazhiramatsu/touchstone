// open: 6:1, 6:1, 6:85, 7:1, 7:1, 8:1, 8:1, 9:1, 9:1, 10:1, 10:1, 11:1, 11:1, 13:1, 13:1, 14:1, 14:1, 15:1, 15:1, 16:1, 16:1, 18:1, 18:1, 19:1, 19:1, 20:1, 20:1, 21:15, 22:14, 22:20
// as a library
// Nothing is found of the parts of what callers hand over by a test that asks less, or for something else, by one that came out as false, by one of another
// thing, and once something else has been put there.
const has = (x: any): x is { by: { n: number } } => typeof x?.by?.n === "number";
export function less(x: any): { by: { n: number; m: string } } { if (has(x)) return x as { by: { n: number; m: string } }; throw new Error("bad"); }
export function no(x: any): { by: { n: number } } { if (!has(x)) return x; throw new Error("bad"); }
export function one(x: any): { a: { n: number }; b: { n: number } } { if (typeof x?.a?.n === "number" && x.b?.n === "a") return x; throw new Error("bad"); }
export function either(x: any): { by: { n: number; m: number } } { if (typeof x?.by?.n === "number" || typeof x?.by?.m === "number") return x; throw new Error("bad"); }
export function another(x: any, y: any): { by: { n: number } } { if (has(y)) return x; throw new Error("bad"); }
export function mixed(x: any, y: any): { by: { n: number; m: number } } { if (typeof x?.by?.n === "number" && typeof (x = y)?.by?.m === "number") return x; throw new Error("bad"); }
const isEither = (x: any): x is { by: { n: number } } => (typeof x?.by?.n === "number" ? x.by.k === "a" : x?.by?.k === "b");
export function chosen(x: any): { by: { n: number } } { if (isEither(x)) return x; throw new Error("bad"); }
export function textual(x: any): number { return x?.constructor?.name === "String" ? x : 0; }
export function listed(x: any): number { return x?.at?.length === 1 && x.charAt?.length === 1 ? x : 0; }
export function called(x: any): number { return x?.prototype?.constructor === x && x ? x : 0; }
export class Box { by: any = { n: "a" }; }
export function boxed(x: any): { by: { n: number } } { if (has(x)) return x; throw new Error("bad"); }
export function made(): { by: { n: string } } { return { by: { n: "a" } }; }
export function given(x: any): number { return typeof x?.by?.n === "string" ? x : 0; }
const inner = (x: any): number => (typeof x?.from?.n === "string" ? x : 0);
export const own = (): number => inner({ from: { n: "a" } });

// open: 7:1, 7:1
// as a library
// Where a part has only some of what is asked for, the thing is one of which both guards may say either, and the one says nothing for the other.
const isFull = (x: any): x is { by: { a: number; b: number } } => typeof x?.by?.a === "number" && typeof x.by.b === "number";
const isA = (x: any): x is { by: { a: number } } => typeof x?.by?.a === "number";
export const full = (x: any): { by: { a: number; b: number } } | undefined => (isFull(x) ? x : undefined);
export function missing(x: any): number { if (typeof x !== "object" || x === null || isA(x) || "by" in x) return 0; return x; }

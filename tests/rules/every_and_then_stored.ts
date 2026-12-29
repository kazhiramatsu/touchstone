// open: 4:5, 5:96, 7:1, 7:1, 7:37, 7:55, 7:60, 7:74
// as a library
// Nor does what `every` has said of a list hold where another function stores something under a number of one that it is handed.
let kept: number[] = [];
export function keep(xs: unknown[]): void { if (xs.every((x) => typeof x === "number")) kept = xs as number[]; }
export function first(xs: unknown[]): void { xs[0] = "a"; }
export function sum(): number { let s = 0; for (const n of kept) { const m: number = n; s += m; } return s; }

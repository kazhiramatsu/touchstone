// open: 4:5, 5:96, 7:1, 7:1, 7:37, 7:55, 7:60, 7:74
// as a library
// A list of which a function has asked `every` may be handed to another function too, which puts something else in it.
let kept: number[] = [];
export function keep(xs: unknown[]): void { if (xs.every((x) => typeof x === "number")) kept = xs as number[]; }
export function add(xs: unknown[]): void { xs.push("a"); }
export function sum(): number { let s = 0; for (const n of kept) { const m: number = n; s += m; } return s; }

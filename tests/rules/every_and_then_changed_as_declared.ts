// open: 4:5, 5:93, 7:55, 7:60, 7:74
// as a library
// So it is of a list whose type tells what its elements are, but for what a function asks of them: the type is the same there.
let kept: number[] = [];
export function keep(xs: (number | null)[]): void { if (xs.every((x) => x !== null)) kept = xs as number[]; }
export function add(xs: (number | null)[]): void { xs.push(null); }
export function sum(): number { let s = 0; for (const n of kept) { const m: number = n; s += m; } return s; }

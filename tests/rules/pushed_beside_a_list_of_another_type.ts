// as a library
// Who puts something into a list of texts changes none of which another function asks with `every` whether it is one of numbers.
export function sum(xs: unknown[]): number { if (!xs.every((x) => typeof x === "number")) return 0; const all: number[] = xs; let s = 0; for (const n of all) s += n; return s; }
export function add(xs: string[], x: string): void { xs.push(x); }

// open: 6:58
// as a library
// What stands in an array of the callers' is what its type says, and no function that every program has under another name
// (`Array.prototype.push` is one): only of those is it not known what the program has put on them.
export class A { kind = "a"; }
export function swap(xs: { k: A; l: A }[]): void { const x = xs[0]; if (x) x.l = x.k; }

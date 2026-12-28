// as a library
// To take something out of somebody's list, to put more behind its end and to store within it leaves no hole.
export function less(xs: string[]): string { xs.pop(); xs.shift(); xs.splice(0, 1, "a"); xs.sort(); xs.reverse(); xs.unshift("b"); xs.copyWithin(0, 1); xs.fill("c"); for (const x of xs) return x; return ""; }
export function none(xs: string[]): string { xs.length = 0; xs[0] = "a"; xs[xs.length] = "b"; for (const x of xs) return x; return ""; }
export function fewer(xs: string[], n: number): string { if (n < xs.length) xs.length = n; if (xs.length > 0) xs.length--; for (const x of xs) return x; return ""; }
export function doubled(xs: number[]): number { let n = 0; for (let i = 0; i < xs.length; i++) xs[i] = xs[i]! * 2; for (const x of xs) n += x; return n; }
// (its type says that nothing may stand there, and that of the other says of none that it is there)
export function sparse(xs: (number | undefined)[]): void { xs.length = 5; delete xs[0]; xs[7] = 7; }
export function clear(o: { [k: string]: number }, k: string): number | undefined { delete o[k]; const n: number | undefined = o[k]; o[k] = 5; return n; }
// (a number is no name of the length that has been stored)
export function at(xs: string[], i: number): string | undefined { return xs[i]; }
console.log(less(["x", "y", "z"]), none(["x"]), fewer(["x", "y", "z"], 2), fewer([], 0), doubled([1, 2]), sparse([1]), clear({ a: 1 }, "a"), at(["x"], 1));

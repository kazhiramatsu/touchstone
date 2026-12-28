// What is stored in an instance of a class is in no object and no array that the program writes out.
class I { a: any = 1; }
function kept(o: { a: any }, i: any, k: string): number { if (typeof o.a !== "number") return 0; i[k] = "s"; const n: number = o.a; return n; }
function listed(xs: number[], i: any, k: string): number { let s = 0; for (let j = 0; j < xs.length; j++) { i[k] = "s"; const n: number = xs[j]!; s += n; } return s; }
console.log(kept({ a: 1 }, new I(), ["a"].join("")), listed([1, 2], new I(), ["length"].join("")));
export {};

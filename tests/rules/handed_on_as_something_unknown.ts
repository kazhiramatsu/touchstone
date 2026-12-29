// open: 4:14, 4:86, 5:14, 5:23
// as a library
// What callers hand over by a type is looked into by a function that takes anything, and so is what was told apart there already.
const last = (x: any): number => { if (typeof x?.first !== "string") return 0; const n: number = x.last; return n; };
export const person = (x: { first: string; last: string }): number => last(x);

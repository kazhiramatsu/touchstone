// open: 4:14, 4:86, 5:14, 5:23
// as a library
// What was told apart where it came in is one of those that are told apart where it goes.
const last = (x: any): number => { if (typeof x?.first !== "string") return 0; const n: number = x.first; return n; };
export const person = (x: unknown): number => (typeof x === "object" && x !== null && "first" in x && "more" in x ? last(x) : 0);

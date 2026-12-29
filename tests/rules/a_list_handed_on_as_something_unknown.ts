// open: 4:14, 4:86, 5:14, 5:21
// as a library
// A list of the callers' may have other names, of which its type does not tell, and a function that takes anything looks for them.
const last = (x: any): number => { if (typeof x?.first !== "string") return 0; const n: number = x.last; return n; };
export const list = (x: string[]): number => last(x);

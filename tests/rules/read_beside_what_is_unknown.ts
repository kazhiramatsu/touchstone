// open: 5:87, 6:86, 7:78
// as a library
// Where the module looks into the elements of one list, what it reads of another and of a map is what it was.
const isUser = (x: any): x is { name: string } => typeof x?.name === "string";
export const first = (xs: unknown[]): string => { const x = xs[0]; return isUser(x) ? x.name : ""; };
export const each = (m: Map<string, number>): void => { for (const [k] of m) { const n: number = k as any; void n; } };
export const lists = (xs: string[][]): void => { for (const x of xs) { const n: number = x as any; void n; for (const y of x) { const s: string = y; void s; } } };

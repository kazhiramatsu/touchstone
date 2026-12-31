// open: 10:14, 10:14, 10:22, 10:96, 11:14, 11:14, 11:21, 11:99, 12:14, 12:14, 12:24, 12:68, 13:14, 13:14, 13:21, 13:73
// as a library
// `last` makes a list of texts shorter, while another function goes through a list that may be the same one, or gives out one of its own that comes back. One of numbers is none of texts, unless
// it is empty, and there is nothing to be taken out of that.
export const last = (names: string[]): string | undefined => names.pop();
export const numbers = (xs: number[], f: (n: number) => number): number[] => xs.map(f);
export const dates = (xs: Date[], f: (d: Date) => void): void => { for (const d of xs) { f(d); d.getTime(); } };
export const flags = (n: number, f: (ns: boolean[]) => void): boolean => { const ns = [true, n > 1]; f(ns); return ns[1]!; };
// (these may be texts)
export const mixed = (xs: (string | bigint)[], f: (x: string | bigint) => bigint): bigint[] => xs.map(f);
export const long = (xs: { length: number }[], f: (x: { length: number }) => symbol): symbol[] => xs.map(f);
export const letters = (xs: "a"[], f: (x: "a") => null): null[] => xs.map(f);
export const some = <T extends string>(xs: T[], f: (x: T) => 5): 5[] => xs.map(f);

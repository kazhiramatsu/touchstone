// open: 6:24, 6:102, 8:14, 8:22, 8:23, 8:101, 9:14, 9:21, 9:22, 9:100, 10:14, 10:20, 10:21, 10:115, 11:14, 11:21, 11:22, 11:100
// as a library
// What is stored in a caller's list or dictionary under a number that nobody knows stands under the name of some number, and under no other.
export function swapped(xs: any[], i: number, j: number): void { const t = xs[i]; xs[i] = xs[j]; xs[j] = t; }
export function put<T>(xs: T[], j: number, x: T): T[] { xs[j] = x; return xs; }
export const beside = (o: { [k: string]: string }, j: number): string => { (o as any)[j] = 5; return o["a"] ?? ""; };
// (by the name of a number it is found, however that is written, and wherever all of them are gone through)
export const there = (o: { [k: string]: string }, j: number): string => { (o as any)[j] = 5; return o["1"] ?? ""; };
export const none = (o: { [k: string]: string }, j: number): string => { (o as any)[j] = 5; return o["NaN"] ?? ""; };
export const all = (o: { [k: string]: string }, j: number): string[] => { (o as any)[j] = 5; return Object.values(o); };
export const text = (o: { [k: string]: string }, j: string): string => { (o as any)[j] = 5; return o["a"] ?? ""; };

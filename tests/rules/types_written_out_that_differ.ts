// open: 17:127, 17:137, 17:151, 18:180, 18:195, 18:209
// as a library
// Two types without a name that say different things under the same names are two.
const a: { readonly x: string } = { x: "a" }, b: { readonly x: number } = { x: 1 }, c: { readonly x?: string } = { x: "a" }, f: { readonly x: (y: string) => string } = { x: (y) => y }, g: { readonly x: (y: number) => number } = { x: (y) => y };
export const text = (): { readonly x: string } => a, count = (): { readonly x: number } => b, may = (): { readonly x?: string } => c;
export const some = (): { readonly x: (y: string) => string } => f, other = (): { readonly x: (y: number) => number } => g;
export const texts = (d: { readonly x: string }): string => d.x + a.x, counts = (d: { readonly x: number }): number => d.x + b.x;
export const lists = (d: readonly { readonly x: string }[]): string => d.map((e) => e.x).join(), sums = (d: readonly { readonly x: number }[]): number => d.reduce((s, e) => s + e.x, 0);
export interface Kept { readonly z: string }
const one: Kept = { z: "a" };
export const keep = (): Kept => one, z = (): string => one.z, drop = (o: { z?: string }): void => { delete o.z; }, take = (o: Kept): string => o.z;
const p: { u: string } = { u: "a" }, q: { u: number } = { u: 1 };
export const s = (): { u: string } => p, t = (): { u: number } => q, ofBoth = (): string => p.u + q.u.toFixed(), n = (): number => q.u;
// (the one is only read, and into the other they may store)
type Any = string | number;
const only: { readonly y: Any } = { y: "a" }, free: { y: Any } = { y: "a" }, onlyNames: { readonly [k: string]: Any } = { a: "a" }, freeNames: { [k: string]: Any } = { a: "a" };
export const read = (): { readonly y: Any } => only, ofRead = (): string => only.y as string, store = (): { y: Any } => free, ofStore = (): string => free.y as string;
export const readNames = (): { readonly [k: string]: Any } => onlyNames, ofReadNames = (): string => onlyNames["a"] as string, storeNames = (): { [k: string]: Any } => freeNames, ofStoreNames = (): string => freeNames["a"] as string;

// open: 17:14, 17:29, 17:93, 17:94, 18:14, 18:31, 18:96, 18:97, 19:14, 19:24, 22:14, 22:25, 22:123, 23:14, 23:27, 23:149
// as a library
// What a function of a caller's says of a thing, by its type `x is T`, is believed: where it says yes and where it says no.
interface Big { readonly big: true; readonly by: number }
interface Small { readonly small: string }
type IsBig = (x: unknown) => x is Big;
interface Asks { isBig(x: unknown): x is Big; readonly small: (x: unknown) => x is Small }

export const ofAnything = (x: unknown, is: IsBig): number => (is(x) ? x.by : 0);
export const ofOneOfTwo = (x: Big | string, is: IsBig): number => (is(x) ? x.by : x.length);
export function comesBackBefore(x: unknown, is: IsBig): number { if (!is(x)) return 0; return x.by; }
export const byAMethod = (x: Big | string, by: Asks): number => (by.isBig(x) ? x.by : x.length);
export const ofAPart = (x: { a: Big | string }, by: Asks): number => (by.isBig(x.a) ? x.a.by : x.a.length);
export const withMore = (x: { a: Big | string; b?: string }, is: IsBig): number => (x.b !== undefined && is(x.a) ? x.a.by + x.b.length : 0);
export const eitherOfTwo = (x: Big | Small | string, by: Asks): string => (by.isBig(x) || by.small(x) ? "" : x);
export const oneAndNotTheOther = (x: Big | Small | string, by: Asks): string => (!by.isBig(x) && by.small(x) ? x.small : "");
export const onlyTheOther = (x: unknown, by: Asks): string => (by.isBig(x) || by.small(x) ? (x as Small).small : "");
export const ofAnotherThing = (x: unknown, y: unknown, is: IsBig): number => (is(x) || is(y) ? (x as Big).by : 0);
export const ofTexts = (x: "a" | "b" | number, is: (x: unknown) => x is "a"): "b" | number => (is(x) ? 1 : x);
export const picked = <T>(xs: readonly (T | undefined)[], is: (x: T | undefined) => x is T): T[] => xs.filter(is);
export const oneByOne = <T>(xs: readonly unknown[], is: (x: unknown) => x is T): T[] => { const out: T[] = []; for (const x of xs) if (is(x)) out.push(x); return out; };
export const notThere = (x: { a: Big | string } | undefined, is: IsBig): { a: Big | string } | null => (is(x?.a) ? null : x as { a: Big | string });
export const thereOrNot = (x: { a: Big | string } | undefined, is: (x: unknown) => x is Big | undefined): { a: Big | string } | null => (is(x?.a) ? x as { a: Big | string } : null);

// open: 5:14, 5:19, 5:91, 7:1, 7:1, 7:136, 7:137, 8:1, 8:1, 8:141, 8:142, 9:1, 9:1, 9:121, 9:122
// as a library
// `is?.(x)` says no as well where there is nobody to ask, and an assertion that nobody makes says nothing. (Where it says yes it has been asked.)
type Is<T> = (x: unknown) => x is T;
export const no = (x: string | number, is?: Is<string>): number => (is?.(x) ? x.length : (x as number));
export const yes = (x: unknown, is?: Is<string>): number => { if (is?.(x)) return x.length; return 0; };
export function said(x: unknown, holds?: (x: unknown) => asserts x is string): number { holds?.(x); return typeof x === "string" ? 0 : (x as string).length; }
export function own(on: boolean, holds?: (x: unknown) => asserts x is string): number { const y: unknown = on ? 5 : "a"; holds?.(y); return (y as string).length; }
export function holds(x: string | number, ok?: (c: boolean) => asserts c): number { ok?.(typeof x === "string"); return (x as string).length; }
export const asked = (x: string | number, is: Is<string>): number => (is(x) ? x.length : (x as number));

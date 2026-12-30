// open: 8:67, 8:79, 8:101, 8:102, 9:89, 12:14, 12:24, 12:78, 12:90, 12:107, 13:14, 13:24, 13:60, 13:72, 13:89, 18:14, 18:31, 18:80, 18:93, 18:110, 18:111, 19:14, 19:29, 19:81, 19:94, 19:111, 19:112, 20:14, 20:26, 20:54, 20:66, 20:83, 23:14, 23:23, 23:60, 23:74, 23:91
// as a library
// A guard of a caller's says of things of the module's own that they are of its type. Those are what can be: a string may be a `{ length: number }`, a function one that something has been put on.
// (What says no leaves an object where the type is `{}`: that no object is left then is not followed.)
const all: readonly (string | number | boolean | null | undefined | { a: number } | { b: string })[] = ["a", "b", 1, true, null, undefined, { a: 1 }, { b: "b" }];
type Is<T> = (x: unknown) => x is T;
export const long = (is: Is<{ length: number }>): number[] => all.flatMap((x) => (is(x) ? [x.length] : []));
export const notLong = (is: Is<{ length: number }>): unknown[] => all.flatMap((x) => (is(x) ? [] : [(x as { a: number }).a]));
export const there = (is: Is<{}>): string[] => all.flatMap((x) => (is(x) ? [] : [String(x satisfies null | undefined)]));
export const missing = (is: Is<null | undefined>): number[] => all.flatMap((x) => (is(x) ? [x === null ? 1 : 2] : [x.toString().length]));
export const texts = (is: Is<"a" | 1>): number[] => all.flatMap((x) => (is(x) ? [x === "a" ? 1 : x + 1] : []));
export const branded = (is: Is<string & { readonly brand: 1 }>): number[] => all.flatMap((x) => (is(x) ? [x as unknown as number] : []));
export const spelled = (is: Is<`a${string}`>): number[] => all.flatMap((x) => (is(x) ? [x as unknown as number] : []));
export const withA = (is: Is<{ a: number }>): number[] => all.flatMap((x) => (is(x) ? [x.a] : []));

const some = [{ u: undefined, w: 1 }, { v: "v" }];
export const undefinedThere = (is: Is<{ u: number | undefined }>): number[] => some.flatMap((x) => (is(x) ? [(x as unknown as { w: number }).w] : []));
export const undefinedStays = (is: Is<{ u: number | undefined }>): string[] => some.flatMap((x) => (is(x) ? [(x as unknown as { w: string }).w] : []));
export const mayBeMissing = (is: Is<{ u?: number }>): (number | undefined)[] => some.flatMap((x) => (is(x) ? [(x as unknown as { v: number | undefined }).v] : []));
export const nullStays = (is: Is<null>): string[] => all.flatMap((x) => (is(x) ? [x as unknown as string] : []));

const calls = [Object.assign(() => "c", { a: 1 }), () => 1, class { static a = 2; }];
export const called = (is: Is<{ a: number }>): number[] => calls.flatMap((f) => (is(f) ? [(f as unknown as () => number)()] : []));
// nobody calls: 22:52

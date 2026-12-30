// open: 10:14, 10:22, 10:69
// as a library
// A guard of a caller's says that something is one of the library's own things: a list, a map, a date.
type Is<T> = (x: unknown) => x is T;
export const lengths = (x: string[] | string, is: Is<string[]>): number => (is(x) ? x.reduce((n, s) => n + s.length, 0) : x.length);
export const held = (x: unknown, is: Is<ReadonlyMap<string, number>>): number => (is(x) ? x.get("a") ?? 0 : 0);
export const year = (x: Date | string, is: Is<Date>): number => (is(x) ? x.getFullYear() : x.length);
export const later = async (x: unknown, is: Is<Promise<number>>): Promise<number> => (is(x) ? (await x) + 1 : 0);
export const filled = (x: unknown, is: Is<Uint8Array>): number => { if (!is(x)) return 0; x[0] = 5; x.set([1, 2]); return x.length; };
export const wrong = (x: unknown, is: Is<Date>): string => (is(x) ? x as unknown as string : "");

// open: 5:14, 5:21, 5:104, 5:110, 5:128, 5:128, 5:142, 6:14, 6:24, 6:134, 6:135, 7:14, 7:25, 7:110
// as a library
// A cast makes something that nobody knows a thing that says of itself what it is.
interface Self { isBig(): this is Self & { readonly by: number } }
export const byIt = (x: unknown): number => { if (typeof x !== "object" || x === null) return 0; const its = x as Self; return its.isBig() ? its.by : 0; };
export const itsText = (x: unknown, is: (x: unknown) => x is string): string => (is(x) || typeof x !== "object" || x === null ? "" : (x as { text: string }).text);
export const asItSays = (x: unknown, is: (x: unknown) => x is { readonly text: string }): number => (is(x) ? x.text as unknown as number : 0);

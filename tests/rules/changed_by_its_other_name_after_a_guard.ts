// open: 6:1, 6:1, 6:119, 6:119, 7:1, 7:1, 7:152, 7:152, 7:152, 8:128, 8:128, 9:1, 9:1, 9:181, 9:181, 10:145, 10:150, 10:158, 11:1, 11:1, 11:152, 11:152, 12:1, 12:1, 12:162, 12:162
// as a library
// What a guard of a caller's has let through is the same thing under its first name: what the program stores there by that, or deletes, is so for the other. So it is with what is in it.
type Is<T> = (x: unknown) => x is T;
type Mixed = { a: string | number; b: number };
export function stored(x: Mixed, is: Is<{ a: string }>): number { const y = x; if (!is(x)) return 0; y.a = 42; return x.a.length; }
export function within(x: { p: { c: string | number } }, is: Is<{ p: { c: string } }>): number { const y = x; if (!is(x)) return 0; y.p.c = 42; return x.p.c.length; }
export function gone(x: { d?: string }, is: Is<{ d: string }>): number { const y = x; if (!is(x)) return 0; delete y.d; return x.d.length; }
export function unknownBefore(x: unknown, is: Is<{ e: string }>): number { const y = x; if (!is(x)) return 0; if (typeof y === "object" && y !== null && "e" in y) y.e = 42; return x.e.length; }
export function listed(x: (string | number)[], is: Is<string[]>): number { const y = x; if (!is(x)) return 0; y.push(42); let n = 0; for (const s of x) n += s.length; return n; }
export function byAnyName(x: Record<string, unknown>, is: Is<{ f: string }>, k: string): number { const y = x; if (!is(x)) return 0; y[k] = 42; return x.f.length; }
export function byAnyOfAny(x: Record<string, unknown>, is: Is<Record<string, string>>, k: string): number { const y = x; if (!is(x)) return 0; y[k] = 42; return x["name"]!.length; }
export function another(x: { g: string | number; h: number }, is: Is<{ g: string; h: number }>): number { if (!is(x)) return 0; x.h = 3; return x.g.length; }

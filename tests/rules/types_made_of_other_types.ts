// open: 4:82, 4:128, 6:40, 8:50, 8:96, 10:94, 11:108, 12:82, 15:1, 15:1, 15:106
// as a library
// What callers get by a type that is made of another one, or of names alone, they use as by any other.
export const calls: Record<"a" | "b", (x: string) => void> = { a: (x) => { const s: 1 = x as any; void s; }, b: (x) => { const s: 2 = x as any; void s; } };
export const some: Record<"n", number> = { n: 1 };
export function read(): number { const s: 1 = some.n as any; return s; }
type Each<T> = { [K in keyof T]: (x: T[K]) => void }; interface P { a: string; readonly b: number }
export const each: Each<P> = { a: (x) => { const s: 1 = x as any; void s; }, b: (x) => { const s: 2 = x as any; void s; } };
type Loose<T> = { -readonly [K in keyof T]: T[K] };
export const loose: Loose<P> = { a: "a", b: 1 }; export function readLoose(): number { const s: 1 = loose.b as any; return s; }
export const picked: Pick<P & { c: number }, "c"> = { c: 1 }; export function readPicked(): number { const s: 1 = picked.c as any; return s; }
export const partly: Partial<{ c: (x: number) => number }> = { c: (x) => { const s: 1 = x as any; return s; } };
// and what they hand over by one
export function given(p: Partial<{ a: number }>, r: Record<"k", string>, o: Readonly<{ a: number }>, q: Required<{ a?: number }>): number { const n: number = p.a ?? 1, s: string = r.k; void s; return n + o.a + q.a; }
export function wrong(p: Partial<{ a: number }>, o: Omit<{ a: number; b: string }, "b">): string { const s: string = o.a as any; return s; }

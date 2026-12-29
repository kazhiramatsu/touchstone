// as a library
// `"a" in x` tells one type of a union from another: what callers hand over as one that has no such name has none.
type U = { a: string; c: 1 } | { b: number };
export const either = (x: U): number => ("a" in x ? x.c : x.b);
export function first(x: U): string | number { if ("a" in x) return x.a; return x.b; }
export function not(x: U): string | number { if (!("b" in x)) return x.a; return x.b; }
export function value(x: { ok: true; value: number } | { ok: false; error: string }): number { if ("error" in x) throw new Error(x.error); return x.value; }
export function maybe(x: { a?: string } | { b: number }): string | number | undefined { if ("a" in x) return x.a; return "b" in x ? x.b : undefined; }
class A { a = 1; } class B { b = "x"; }
export const made = (): [A, B] => [new A(), new B()];
export const ofClasses = (x: A | B): string => ("a" in x ? `${x.a}` : x.b);
export const listed = (xs: U[]): number => { let n = 0; for (const x of xs) n += "a" in x ? x.c : x.b; return n; };
export async function later(load: () => Promise<U>): Promise<number> { const x = await load(); return "a" in x ? x.c : x.b; }
export const orText = (x: U | string): number => (typeof x === "string" ? 1 : "a" in x ? x.c : x.b);
export const orList = (x: string[] | { b: number }): number => ("b" in x ? x.b : x.length);
export function move(x: { swim(): void } | { fly(): void }): void { if ("swim" in x) return x.swim(); return x.fly(); }
const K = "only";
export const byConstant = (x: { only: 1; c: 1 } | { b: number }): number => (K in x ? x.c : x.b);

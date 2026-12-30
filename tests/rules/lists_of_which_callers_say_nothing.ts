// in part: 8:67
// as a library
// What a caller hands over as `unknown`, `any` or a type parameter is an array of theirs once `Array.isArray` has said so, with anything in it.
const { isArray } = Array;
export function sized(x: unknown): number { return Array.isArray(x) ? x.length : 0; }
export function joined(x: any): string { if (isArray(x)) return x.join(","); return ""; }
export function empty(x: unknown): boolean { if (x == null) return true; if (typeof x === "string" || Array.isArray(x)) return x.length === 0; return typeof x === "object" && Object.keys(x).length === 0; }
export function cloned<T>(x: T): T { if (Array.isArray(x)) return x.map((e) => cloned(e)) as T; return x; }
export function flat(xs: unknown[]): unknown[] { const out: unknown[] = []; for (const x of xs) if (Array.isArray(x)) out.push(...flat(x)); else out.push(x); return out; }
export function equal(a: unknown, b: unknown): boolean { return Object.is(a, b) || Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => equal(x, b[i])); }
export function counted(o: { items?: unknown }): number { const { items } = o; if (!Array.isArray(items)) throw new Error("no items"); return items.length; }
// (what they hand over by another type stays what that says, and so does what the module has made)
export function texts(x: string[]): string[] { const y: unknown = x; return Array.isArray(y) ? y : []; }
export function either(x: string | string[]): string[] { return Array.isArray(x) ? x : [x]; }
const of = (x: unknown): number => (Array.isArray(x) ? x.length : 0);
export const two: number = of([1, 2]);

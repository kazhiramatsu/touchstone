// A caller may write `r.ok = false` into what it gets, unless `ok` is `readonly`: then it is no Result any more.
export type Result<T> = { ok: true; value: T } | { ok: false }; export type Kept<T> = { readonly ok: true; value: T } | { readonly ok: false };
export function ok<T>(value: T): Result<T> { return { ok: true, value }; }
export function kept<T>(value: T): Kept<T> { return { ok: true, value }; }
export function more(o: { items: unknown }, xs: string[]): string[] { if (Array.isArray(o.items)) o.items.push(o.items.length); return xs; }
export function texts(x: unknown): string[] { return Array.isArray(x) ? x : []; }

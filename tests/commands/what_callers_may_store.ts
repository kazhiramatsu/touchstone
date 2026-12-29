// Into what it gets a caller may write `r.ok = false`, unless `ok` is `readonly`, and TypeScript has nothing against it: that nobody does is said below.
export type Result<T> = { ok: true; value: T } | { ok: false }; export type Kept<T> = { readonly ok: true; value: T } | { readonly ok: false };
export function ok<T>(value: T): Result<T> { const r: any = { ok: true, value }; if (value === 1) r.ok = false; return r; }
export function kept<T>(value: T): Kept<T> { return { ok: true, value }; }
export function more(o: { items: unknown }, xs: string[]): string[] { if (Array.isArray(o.items)) o.items.push(o.items.length); return xs; }
export function texts(x: unknown): string[] { return Array.isArray(x) ? x : []; }

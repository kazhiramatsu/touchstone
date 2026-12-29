export type Kept<T> = { readonly ok: true; readonly value: T } | { readonly ok: false };
export function kept<T>(value: T): Kept<T> { return { ok: true, value }; }

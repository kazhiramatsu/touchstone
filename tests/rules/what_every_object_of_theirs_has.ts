// as a library
// A type that does not tell of `hasOwnProperty` or `toString` says no less of them than TypeScript does: every object has them, and whoever
// calls the module puts nothing in their place.
type L = { a: string };
export function text(o: L): string { return o.toString(); }
export function less(o: {}): string { return o.toString(); }
export function maybe(o: L | undefined): string | undefined { return o?.toString(); }
export function has(o: L, k: string): boolean { return o.hasOwnProperty(k); }
export function shown(o: L): boolean { return o.propertyIsEnumerable("a"); }
export function told(o: { a?: string; b?: string }, k: "a" | "b"): string | undefined { return o.hasOwnProperty(k) ? o[k] : ""; }
export function sum(o: Record<string, number>): number { let n = 0; for (const k in o) if (o.hasOwnProperty(k)) n += o[k]!; return n; }

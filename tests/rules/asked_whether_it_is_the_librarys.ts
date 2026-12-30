// in part: 15:68, 15:125, 15:184
// as a library
// `x instanceof Map` says of what a caller hands over as `unknown` that it is a map of theirs, with anything in it.
export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof RegExp && b instanceof RegExp) return a.source === b.source && a.flags === b.flags;
  if (a instanceof Map && b instanceof Map) { if (a.size !== b.size) return false; for (const [k, v] of a) if (!b.has(k) || !deepEqual(v, b.get(k))) return false; return true; }
  if (a instanceof Set && b instanceof Set) { if (a.size !== b.size) return false; for (const v of a) if (!b.has(v)) return false; return true; }
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
}
export function told(e: unknown): string { if (e instanceof TypeError) return e.message; if (e instanceof Error) return e.stack ?? e.name; return typeof e === "string" ? e : String(e); }
export function caught(e: unknown): string { try { throw e; } catch (x) { return x instanceof Error ? x.message : "?"; } }
export function copied<T>(v: T): T { if (v instanceof Date) return new Date(v.getTime()) as T; if (Array.isArray(v)) return v.map((x) => copied(x)) as T; if (v instanceof Map) return new Map([...v].map(([k, x]) => [copied(k), copied(x)])) as T; return v; }
class Coded extends Error { code = 1; }
export function code(e: unknown): number { if (e instanceof Coded) return e.code; if (e instanceof Error) return e.message.length; return 0; }
export function make(): Coded { return new Coded("a"); }
// (of such a function `new` makes objects as well, and one of these is no map)
export function first(a: any): string { if (a instanceof Map) for (const [k] of a) return typeof k; return ""; }

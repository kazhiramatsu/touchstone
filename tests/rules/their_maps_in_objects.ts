// as a library
// A map, a set or a promise in an object of a caller's, or given by a function of theirs, is what its type says of it.
class A { a = 1; }
export interface Ctx { cache: Map<string, number>; seen: Set<string>; readonly: ReadonlyMap<string, number>; some: ReadonlySet<string>; load(k: string): Promise<string>; all(): Map<string, number>; inner: Map<string, Set<number>>; calls: Map<string, () => number>; lists: Map<string, string[]> }
export function get(c: Ctx): number { return c.cache.get("a") ?? 0; }
export function each(c: Ctx): number { let n = 0; for (const [k, v] of c.cache) n += v + k.length; for (const v of c.cache.values()) n += v; c.cache.forEach((v) => { n += v; }); return n; }
export function has(c: Ctx, k: string): number { if (c.cache.has(k)) return c.cache.get(k)!; c.cache.set(k, 1); return c.cache.size; }
export function seen(c: Ctx, k: string): string[] { if (!c.seen.has(k)) c.seen.add(k); return [...c.seen].map((s) => s + "x"); }
export function given(c: Ctx): number { let n = c.all().get("a") ?? 0; for (const v of c.all().values()) n += v; return n; }
export async function waited(c: Ctx): Promise<string> { const s = await c.load("a"); return s + (await Promise.all([c.load("b")]))[0]; }
export function only(c: Ctx, k: string): number { let n = 0; for (const [k, v] of c.readonly) n += v + k.length; c.readonly.forEach((v) => { n += v; }); if (c.readonly.has(k)) return c.readonly.get(k)!; return n + [...c.readonly.keys()].length; }
export function some(c: Ctx): string[] { return [...c.some].map((s) => s + "x"); }
export function copied(c: Ctx): Map<string, number> { return new Map(c.readonly); }
export function nested(c: Ctx): number { let n = 0; for (const s of c.inner.values()) for (const x of s) n += x; const m = c.inner.get("a") ?? new Set<number>(); m.add(1); c.inner.set("a", m); return n; }
export function called(c: Ctx): number { let n = 0; for (const g of c.calls.values()) n += g(); c.calls.forEach((g) => { n += g(); }); return n; }
export function pushed(c: Ctx, k: string, v: string): string[] { const l = c.lists.get(k); if (l) l.push(v); else c.lists.set(k, [v]); return [...c.lists.entries()].flatMap(([k, vs]) => vs.map((v) => k + v)); }
export function weakly(c: { w: WeakMap<object, A>; s: WeakSet<object> }, o: object): A { const x = c.w.get(o); if (x) return x; if (!c.s.has(o)) c.s.add(o); const y = new A(); c.w.set(o, y); return y; }
export interface Repo<T> { all: ReadonlyMap<string, T> }
export function found<T>(c: Repo<T>, k: string): T { const x = c.all.get(k); if (x === undefined) throw new Error(k); return x; }
export function texts(load: () => Map<string, number>): string[] { const m = new Map(load()); return [...m.keys()].concat([...load().values()].map(String)); }
export async function loaded(load: (k: string) => Promise<string>): Promise<string[]> { const a = await Promise.all(["a", "b"].map(load)); const b = await load("x").then((x) => x + "y").catch(() => "z"); return [...a, b]; }
export function sums(xs: Map<string, number>[]): number { let n = 0; for (const m of xs) for (const v of m.values()) n += v; return n; }
export interface Mine<K, V> { get(k: K): V | undefined; has(k: K): boolean; set(k: K, v: V): this; delete(k: K): boolean; readonly size: number; clear(): void }
export function mine(c: { m: Mine<string, number> }, k: string): number { c.m.set(k, 1).set("b", 2); c.m.delete(k); c.m.clear(); const x = c.m.get(k); return c.m.size + (x ?? 0); }
export class S { private readonly m = new Map<string, number>(); constructor(from: ReadonlyMap<string, number>) { for (const [k, v] of from) this.m.set(k, v); } get(k: string): number | undefined { return this.m.get(k); } all(): Map<string, number> { return this.m; } }

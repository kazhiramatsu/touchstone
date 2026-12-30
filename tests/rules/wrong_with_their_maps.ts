// open: 4:1, 6:54, 9:48, 10:46, 11:1, 11:1, 12:1, 12:1, 13:1, 13:1, 13:137, 14:1, 14:82
// as a library
// What the program puts into a map of theirs, and what it takes for granted of one.
class A { a = 1; }
export interface Ctx { cache: Map<string, A>; clear(): void }
export function put(c: Ctx): void { c.cache.set("a", "no" as any); }
export function after(c: Ctx): A | undefined { return c.cache.get("a"); }
export interface Nums { cache: Map<string, number | string>; clear(): void }
export function other(c: Nums): string { const x: string | undefined = (c.cache as any).other; return typeof x; }
export function own(c: Nums): string { const x: string | undefined = (c.cache as any).get; return typeof x; }
export function cleared(c: Nums, k: string): number | string { if (c.cache.has(k)) { c.cache.clear(); return c.cache.get(k)!; } return 0; }
export function emptied(c: Nums, k: string): number | string { if (c.cache.has(k)) { c.clear(); return c.cache.get(k)!; } return 0; }
export function wrong(c: Nums, k: string): number { if (c.cache.has(k)) { const v = c.cache.get(k)!; if (typeof v === "string") { const x: number = v as any; return x; } return v; } return 0; }
export async function waited(c: { p: Promise<string> }): Promise<number> { const n: number = (await c.p) as any; return n; }
// nobody calls: 4:1

// open: 5:1, 5:1, 5:1, 5:23, 5:91, 6:1, 6:1, 6:24, 6:104, 7:1, 7:1, 7:27, 7:94, 8:1, 8:1, 8:24, 8:79, 8:88, 8:100, 9:1, 9:1, 9:24, 9:88, 9:93, 9:95, 10:62, 10:103, 10:120, 10:132, 11:1, 11:1, 11:69, 11:73, 11:132, 12:13, 14:1, 14:1
// in part: 11:22, 11:73
// as a library
// What the module deletes of something that callers hand over is gone, whatever the type says, and they have it without that.
export function named(x: { a: string; b?: string }): string { delete (x as any).a; return x.a; }
export function chosen(x: { c: string; d?: string }, k: string): string { delete (x as any)[k]; return x.c; }
export function reflected(x: { e: string }): string { Reflect.deleteProperty(x, "e"); return x.e; }
export function copied(x: { f: string }): string { delete (x as any).f; const y = { ...x }; return y.f; }
export function within(x: { g: { h: string } }): string { delete (x as any).g.h; const { g: { h } } = x; return h; }
export function each(xs: { i: string }[]): void { for (const x of xs) delete (x as any).i; for (const x of xs) { const i: string = x.i; void i; } }
export function kept(m: Map<string, { j: string }>): string { const x = m.get("j"); if (!x) return ""; delete (x as any).j; return x.j; }
class Own { k = "k"; }
export const own = new Own();
export function ofClass(x: Own): string { delete (x as any).k; return x.k; }
// (what may be missing may be deleted)
export function may(x: { l: string; m?: string }): string { delete x.m; return x.l + (x.m ?? ""); }
export function counted(x: Record<string, number>, k: string): number { delete x[k]; return x[k] ?? 0; }
export function rest(x: { n: string; o?: number }): { n: string } { delete x.o; return x; }

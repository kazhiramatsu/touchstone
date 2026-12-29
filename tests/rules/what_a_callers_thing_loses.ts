// open: 4:1, 4:1, 4:1, 4:23, 4:91, 5:1, 5:1, 5:24, 5:104, 6:1, 6:1, 6:27, 6:94, 7:1, 7:1, 7:24, 7:79, 7:88, 7:100, 8:1, 8:1, 8:24, 8:88, 8:93, 8:95, 9:62, 9:103, 9:120, 9:132, 10:1, 10:1, 10:69, 10:73, 10:132, 13:1, 13:1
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

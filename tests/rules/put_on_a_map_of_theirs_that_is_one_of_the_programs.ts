// open: 3:46, 3:46, 4:1, 4:1
// as a library
export class M extends Map<string, number> { n = 1; }
export function f(a: unknown): number { if (a instanceof Map) (a as any).n = "x"; if (a instanceof M) return a.n; return 0; }

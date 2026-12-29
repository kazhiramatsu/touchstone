// open: 13:14, 13:23, 13:138, 14:14, 14:23, 14:39, 14:102, 14:148, 15:14, 15:22, 15:38, 15:101, 15:126, 16:14, 16:23, 16:112, 17:14, 17:24, 17:154
// as a library
// Whoever gets what has come out of JSON by a type may store there what is of that type. That is none of what stood there when it was asked for, unless they had it before that.
type Named = { c: { n: string } };
export const parsed = (t: string): Named | undefined => { const v: any = JSON.parse(t); return typeof v?.c?.n === "string" ? v : undefined; };
const isNamed = (e: any): e is Named => typeof e?.c?.n === "string";
export const guarded = (t: string): Named | undefined => { const v: any = JSON.parse(t); return isNamed(v) ? v : undefined; };
export const each = (t: string): Named[] => { const all: any = JSON.parse(t); return Array.isArray(all) ? all.filter((e) => typeof e?.c?.n === "string") : []; };
export const deeper = (t: string): { d: Named } | undefined => { const v: any = JSON.parse(t); return typeof v?.d?.c?.n === "string" ? v : undefined; };
type Runs = { c: { f: () => void } }; type Part = Runs["c"];
const runs = (e: any): boolean => typeof e.c?.f === "function", after = (e: any, p: Part): boolean => { e.c = p; return typeof e.c?.f === "function"; };
export const never = (t: string): number => { const v: any = JSON.parse(t); if (typeof v?.c?.f === "function") { const q: number = v.q; return q; } return 1; };
export const stored = (t: string, p: Part): number => { const v: any = JSON.parse(t); v.c = p; if (typeof v.c?.f === "function") { const q: number = v.q; return q; } return 1; };
export const handed = (t: string, g: (x: Runs) => void): number => { const v: any = JSON.parse(t); g(v); if (typeof v.c?.f === "function") { const q: number = v.q; return q; } return 1; };
export const asked = (t: string, g: (x: Runs) => void): number => { const v: any = JSON.parse(t); g(v); if (runs(v)) { const q: number = v.q; return q; } return 1; };
export const itself = (t: string, p: Part): number => { const v: any = JSON.parse(t); if (after(v, p)) { const q: number = v.q; return q; } return 1; };
export const further = (t: string, p: Part): number => { const v: any = JSON.parse(t); v.d = { c: p, q: t }; if (typeof v.d.c?.f === "function") { const q: number = v.d.q; return q; } return 1; };

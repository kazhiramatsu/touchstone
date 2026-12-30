// open: 16:1, 16:1, 16:101, 16:105, 16:146, 20:109, 20:121, 22:14, 22:14, 24:14, 24:14, 24:14, 29:1, 29:1
// as a library
// What a caller's function gives that has several signatures is told by the one that the call is by. Where it is called by another type
// it is not known which: that gives anything.
export interface Two { (x: string): string; (x: number): number }
export interface Same { (x: string): string; (x: number): string }
class Mine { n = 1; }
export interface Take { (m: Mine): string; (m: Mine[]): number }
export function first(f: Two): string { return f("s"); }
export function second(f: Two): number { return f(1); }
export function under(h: { f: Two }): number { return h.f(1); }
export function through(f: Two): string { const g = f; return [f].map((k) => k("s"))[0]! + g("s"); }
export class Holds { constructor(private f: Two) { } run(): number { return this.f(2); } }
export function handed(t: Take): number { const m = new Mine(); const s: string = t(m); void s; const n: number = m.n; return n; }
// the program has it by another type
export function other(h: { f: Two }): string { const g: (x: number) => string | number = h.f; const r = g(1); if (typeof r === "number") { const s: "never" = r as any; return s; } return r; }
export function all(f: Same): string[] { const g: (x: number) => string = f; return [...[1].map(f), g(1)]; }
export function same(h: { f: Same }): string { const g: (x: number) => string = h.f; return g(1); }
export interface Keeps { (x: string): string; (m: Mine): number }
export function keeps(h: { f: Keeps }): void { const g: (m: Mine) => string | number = h.f, m = new Mine(); g(m); const n: 1 = m.n as any; void n; }
// they put one there, and call what they find
export const kept: { f?: Two } = {};
export function put(f: Two): string { kept.f = f; return kept.f("s"); }
export const own: { f: Two } = { f: ((x: any) => x) as any };
export function wrong(): void { own.f = ((x: any) => true) as any; }
export function into(o: { f: Two }): void { o.f = ((x: any) => "t") as any; }
export function stays(o: { f: Two }, f: Two): void { o.f = f; const s: string = o.f("s"), n: number = o.f(1); void s; void n; }
// a method of several signatures, in whose place they may have another one
export class Over { r = 1; get(k: "a"): string; get(k: "b"): number; get(k: string): string | number { return k === "a" ? "x" : this.r; } }
export function over(o: Over): string { return o.get("a"); }
// (where all of them give the same each object calls what is its own)
export interface Named { readonly f: Same; readonly n: number | string }
export const one: Named = { f: function (this: any, x: any): any { const n: number = this.n; return x + String(n); } as any, n: 1 }, two: Named = { f: ((x: any) => String(x)) as any, n: "b" };

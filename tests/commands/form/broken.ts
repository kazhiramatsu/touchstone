// Here it matters, but for one, and what is open is open because of it.
export interface Named { name: string }
export function parsed(text: string): Named { return JSON.parse(text); }
export const isNamed = (x: unknown): x is Named => typeof x === "object" && x !== null && "name" in x;
export const last = (xs: readonly string[]): string => xs[xs.length - 1]!;
export const length = (xs: readonly string[]): number => (xs as any).length;
export class Box { value = 1; size(): number { return this.value; } }
export function spoil(b: Box): void { b.size = () => "a" as any; }
// (nobody's word is taken for this, and yet it does not hold)
export class Pair { left: string | null = "a"; both(g: () => void): string { if (this.left !== null) { g(); return this.left; } return ""; } }
// (what is handed over is one with the call)
export const given = (f: (x: number) => void): void => { (f as any)("b"); };
// (a name stands for what is declared by it)
export const named = (o: { a: string | number }): string => { const any = o as any; const n: string = any.a; return n; };
// (what stands in another function is not on the way)
const first = (s: string, f: () => string): string => (s === "" ? f() : s);
export const beside = (o: { a?: string }): string => first(o.a!, () => 5 as any);
// (nor is a guard for all that is in it)
export const isShort = (x: unknown, text: string): x is string => { const n: number = JSON.parse(text); return typeof x === "string" && x.length < n; };

// as a library
export const o: { m(): number; g: () => string } = { m() { return 1; }, g: () => "a" };
export class C { v = 1; f: (x: number) => string = (x) => String(x); m(k: string): string { return this.f(this.v) + k; } static make(): C { return new C(); } }
export function each(xs: number[], f: (x: number) => boolean): number { let n = 0; for (const x of xs) if (f(x)) n += x; return n; }
export interface P { x: number; tag?: string }
export function add(a: P, b: P): P { return { x: a.x + b.x, tag: a.tag ?? "none" }; }
export async function later(p: Promise<number>): Promise<number> { return (await p) + 1; }
export const table = new Map<string, number>([["a", 1]]);
export {};

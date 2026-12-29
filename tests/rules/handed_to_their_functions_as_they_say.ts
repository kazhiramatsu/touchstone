// as a library
// Functions of the callers' that are handed what their types say, by those types and by others.
export function optional(f: (x: number, y?: string) => void): void { f(1); f(2, "a"); f(3, undefined); (f as any)(4); }
export function rest(f: (...x: number[]) => void): void { f(); f(1, 2, 3); (f as any)(); (f as any)(4, 5); }
export function pairs(f: (a: number, b: string) => void, xs: [number, string][]): void { for (const p of xs) f(...p); }
export function parts(f: (...p: [a: number, b?: string]) => void): void { f(1); f(1, "a"); (f as any)(2, "b"); }
export function wrapped<A extends unknown[], R>(f: (...a: A) => R): (...a: A) => R { return (...a) => f(...a); }
export function several(f: { (x: number): void; (x: string): void }): void { f(1); f("b"); (f as any)("a"); }
// (what is behind those that it takes nobody asks)
export function more(f: (x: number) => void): void { (f as any)(1, "a", true); [1, 2].forEach(f); }
export function each(xs: string[], f: (x: string, i: number) => void): void { xs.forEach(f); for (const [i, x] of xs.entries()) f(x, i); }
export function sorted(xs: number[], by: (a: number, b: number) => number): number[] { return [...xs].sort(by); }
export function bound(o: { f(this: { n: number }, x: number): void }, t: { n: number }): void { o.f.call(t, 1); o.f.apply(t, [1]); const g = o.f.bind(t); g(2); }
export function kept(m: Map<string, number>, s: Set<unknown>): void { m.set("a", 1); (m as any).set("b", 2); s.add("c"); }
export async function waited(ps: Promise<number>[], f: (x: number[]) => void): Promise<void> { f(await Promise.all(ps)); for (const p of ps) p.then((v) => f([v]), () => f([])); }
// (`next` of an iterator may be called with nothing, and is, where another begins with it)
export function* relayed(xs: Iterable<number, void, string>): Generator<number, void, string> { yield* xs; }
export type Handler = (e: { type: "a"; n: number } | { type: "b"; s: string }) => void;
export class Bus {
  private readonly hs = new Set<Handler>();
  on(h: Handler): () => void { this.hs.add(h); return () => { this.hs.delete(h); }; }
  emit(n: number): void { for (const h of this.hs) h({ type: "a", n }); }
}

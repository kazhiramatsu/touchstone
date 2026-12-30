// open: 16:64, 19:14, 19:22, 20:1, 21:14, 21:23, 21:93, 22:14, 22:23, 23:14, 23:107, 24:14, 24:20, 24:86, 25:14, 25:22
// as a library
// What callers hand over of a class of the module's own is gone through by the class's iterator, and nothing else comes of that.
export class Bits {
  private bits: number[] = [];
  add(i: number): this { this.bits.push(i); return this; }
  *[Symbol.iterator](): Generator<number> { for (const b of this.bits) yield b; }
  or(o: Bits): Bits { const r = new Bits(); for (const i of this) r.add(i); for (const i of o) r.add(i); return r; }
}
export class Range { constructor(readonly n: number) { } [Symbol.iterator](): Iterator<number> { let i = 0; const n = this.n; return { next: () => (i < n ? { done: false, value: i++ } : { done: true, value: undefined }) }; } }
export const sum = (r: Range): number => { let s = 0; for (const i of r) s += i; return s; };
export const all = (b: Bits): number[] => [...b];
export const more = (b: Bits, xs: number[]): number[] => [...xs, ...b];
export function* each(b: Bits): Generator<number> { yield* b; }
export async function awaited(b: Bits): Promise<number[]> { const out: number[] = []; for await (const x of b) out.push(x); return out; }
export const first = (b: Bits): number | undefined => { const [a] = b; return a; };
export const set = (b: Bits): Set<number> => new Set(b);
// (and no more than that is believed: neither of the class nor of what may be a list, a text or something else)
export const texts = (b: Bits): string[] => [...(b as any)];
export function* wrong(b: Bits): Generator<string> { yield* b as any; }
export const either = (b: Bits | string[] | string): number => { for (const x of b) { const n: number = x as any; return n; } return 0; };
export const listed = (xs: Iterable<string>): number[] => [0, ...(xs as any)];
export const later = async (xs: Iterable<string>): Promise<number> => { for await (const x of xs) { const n: number = x as any; return n; } return 0; };
export const any = (o: { a: number }): number => { for (const x of o as any) { const n: number = x; return n; } return 0; };
export const lists = (xs: string[]): number[] => [...(xs as any)];

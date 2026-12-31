// as a library
// What callers hand over has nothing under a name that its type does not name, where it is taken here for something of a type that does.
interface A { a: string } interface B { a: string; b?: number } interface C { a: string; c: Date }
export const same = (x: A): B => x;
export const after = (x: A): number => { const y: B = x; return y.b ?? 0; };
export const copied = (x: A): number => { const r = { ...x }, y: B = r; return y.b ?? 0; };
export const each = (xs: A[]): B[] => xs;
export const behind = (x: { of: A }): { of: B } => x;
export const twice = (x: C): B => { const y: A = x; return y; };
export const later = async (g: () => Promise<A>): Promise<B> => g();
export class Kept { constructor(readonly of: B) { } n(): number { return this.of.b ?? 1; } }
export const kept = (x: A): Kept => new Kept(x);
export const told = (g: (x: B) => void, x: A): void => g(x);
export const among = (x: A | { d: bigint }): B | undefined => ("a" in x ? x : undefined);
export const cast = (x: A): B => x as B;
export const under = (all: Record<string, A>): { [k: string]: B } => all;
export const texts = (x: A): string => { const y = { ...x }; return `${y}`; };

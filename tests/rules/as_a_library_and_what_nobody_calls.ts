// open: 4:14, 4:46, 5:15, 5:61, 5:118, 5:124, 6:15, 7:15, 7:73, 8:43, 8:67, 8:90, 8:90, 8:212, 8:241, 8:302, 8:314, 9:7, 9:44, 9:44, 9:69, 9:93, 9:93, 9:122, 11:14, 11:34, 11:99, 12:42, 12:75, 14:41, 14:145, 14:157, 21:20
// as a library
// What nobody calls, as far as can be seen, is asked for all the same: for arguments of its parameters' types, and a method for what its class says.
const cast = (x: string | number): string => x as string;
const inner = (x: number): (() => string) => { const deep = (z: string | undefined): string => z!; void deep; return () => (x as any) as string; };
const steps = function* (xs: string[]): Generator<string> { yield xs[0]!; };
const later = async (xs: string[]): Promise<string> => { await 0; const s: string = xs[0]!; return s; };
class Hidden { size: number | string = 1; area(): number { return this.size as number; } static of(x: any): Hidden { return x; } static n: number | string = 1; static more(): number { return this.n as number; } get twice(): string { return this.size as string; } set twice(v: string | number) { const s: string = v as string; void s; } }
const literal = { n: 1 as number | string, get a(): string { return this.n as string; }, m: function (): string { return this.n as string; } };
// (a class that nobody makes is made, and its private parts are those of all that there are)
class Made { readonly x: string; y: string = 1 as any; constructor(x: string | number) { this.x = x as string; } }
class Private { #v: number | string = 1; bad(x: Private): number { return x.#v as number; } live(): number { this.#v = "a"; return 1; } }
export const one = new Private().live();
class Bare { #m(): number { return 1; } #n(): string { return 1 as any; } good(x: Bare): number { return x.#m(); } bad(x: Bare): number { const s: string = x.#n(); return s === "" ? 0 : 1; } }
// (what takes a `never` nobody can call)
const none = (x: never, y: string): number => { void x; return y as any; };
// (and what keeps to its types does so)
const wide = <T extends { a: number }>(x: T, ...rest: T[]): number => x.a + rest.length;
const parts = ({ a, b: [c] }: { a: string; b: [number] }, d = 1): string => a + String(c + d);
abstract class Shape { abstract area(): number; twice(): number { return this.area() * 2; } }
export const all = [cast, none, inner, steps, later, Hidden, literal, Made, Bare, wide, parts, Shape].length;
// nobody calls: 4:7, 5:7, 5:54, 5:118, 6:7, 7:7, 8:1, 8:43, 8:97, 8:168, 8:216, 8:268, 9:48, 9:90, 11:1, 12:42, 14:1, 14:14, 14:41, 14:75, 14:116, 18:7, 19:7, 20:49

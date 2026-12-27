// no rule: 5:21, 6:20, 7:21, 8:10, 8:30, 8:58, 8:81, 8:121, 8:150, 9:15
// A type that TypeScript does not find is `any` to it. Nothing would be asked where it stands, so it is told.
enum Kind { A, B }
interface P { x: number }
interface Q extends Nope { y: number }
class C implements Nobody { z = 1; }
type Each = { [k in Names]: number };
const a: Nope = 3 as any, b: Kind.C = 4 as any, c: Array<Nope> = [3 as any], d: import("./nothing.ts").Q = 1 as any, e: typeof nobody = 1 as any, f: P["zz"] = 1 as any;
const g = (x: Kind.C | Kind.A): void => { };
// (and these are there)
class Up<T> { constructor(readonly t: T) { } }
class Down extends Up<P["x"]> { }
const isP = (x: unknown): x is P => true, i = [1, 2] as const, j: (typeof i)[number] = 1, h: typeof j = 1;
console.log(a, b, c, d, e, f, new C().z, new Down(1).t, isP(1), h, i, j); g(7 as any);

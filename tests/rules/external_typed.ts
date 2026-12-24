// open: 9:14, 9:43, 15:14, 15:48, 15:49, 18:14, 18:50, 18:51, 18:103, 25:14, 25:53
// as a library
// Hostile external `typed` inputs: getter TOCTOU, undeclared extra properties, self-corruption, and structural subtyping.
interface Opt { x?: number; }
interface Point { x: number; }
interface Point3D { x: number; y: number; }

// getter TOCTOU: checking p.x !== undefined then re-reading p.x is unsound against hostile getters/proxies
export const toctou: (p: Opt) => number = (p: Opt): number => (p.x !== undefined ? p.x : 0);

// binding p.x to a local variable once is sound
export const safeLocal: (p: Opt) => number = (p: Opt): number => { const v = p.x; return v !== undefined ? v : 0; };

// undeclared extra property on external typed input can be anything (`comes`)
export const extraProp: (p: Point) => number = (p: Point): number => (p as any).z;

// self-corruption: storing a bad value onto an external typed input pollutes subsequent reads
export const selfCorrupt: (p: Point) => number = (p: Point): number => { (p as any).x = "bad"; return p.x; };

// structural subtyping: Point3D is a subtype of Point
export const subOk: (p: Point3D) => Point = (p: Point3D): Point => p;

// array parameter from external typed input: .length is always number, element read can be undefined
export const arrLenOk: (xs: number[]) => number = (xs: number[]): number => xs.length;
export const arrElemBad: (xs: number[]) => number = (xs: number[]): number => xs[0]!;
export const arrIterOk: (xs: number[]) => number = (xs: number[]): number => { let s = 0; for (const x of xs) s += x; return s; };

console.log(typeof toctou, typeof safeLocal, typeof extraProp, typeof selfCorrupt, typeof subOk, typeof arrLenOk, typeof arrElemBad, typeof arrIterOk);

// open: 8:7, 8:36, 14:7, 14:41, 14:42, 17:7, 17:43, 17:44, 17:96, 24:7, 24:46
// Hostile external `typed` inputs: getter TOCTOU, undeclared extra properties, self-corruption, and structural subtyping.
interface Opt { x?: number; }
interface Point { x: number; }
interface Point3D { x: number; y: number; }

// getter TOCTOU: checking p.x !== undefined then re-reading p.x is unsound against hostile getters/proxies
const toctou: (p: Opt) => number = (p: Opt): number => (p.x !== undefined ? p.x : 0);

// binding p.x to a local variable once is sound
const safeLocal: (p: Opt) => number = (p: Opt): number => { const v = p.x; return v !== undefined ? v : 0; };

// undeclared extra property on external typed input can be anything (`comes`)
const extraProp: (p: Point) => number = (p: Point): number => (p as any).z;

// self-corruption: storing a bad value onto an external typed input pollutes subsequent reads
const selfCorrupt: (p: Point) => number = (p: Point): number => { (p as any).x = "bad"; return p.x; };

// structural subtyping: Point3D is a subtype of Point
const subOk: (p: Point3D) => Point = (p: Point3D): Point => p;

// array parameter from external typed input: .length is always number, element read can be undefined
const arrLenOk: (xs: number[]) => number = (xs: number[]): number => xs.length;
const arrElemBad: (xs: number[]) => number = (xs: number[]): number => xs[0]!;
const arrIterOk: (xs: number[]) => number = (xs: number[]): number => { let s = 0; for (const x of xs) s += x; return s; };

console.log(typeof toctou, typeof safeLocal, typeof extraProp, typeof selfCorrupt, typeof subOk, typeof arrLenOk, typeof arrElemBad, typeof arrIterOk);

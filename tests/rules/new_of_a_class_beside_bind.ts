// open: 8:17, 10:7, 10:14, 15:83, 15:105
// as a library
// `new` of a class by its name runs that class and nothing else, though somewhere `bind` makes a function: only one that comes from there may be
// one that `bind` has made.
let d: string | undefined = "d", e: string | undefined = "e";
const raw = (x: number): number => x;
class Mine { x = 1; }
class Changes { x = 1; constructor() { clear(); } }
export const bound: (x: number) => number = raw.bind(null);
const Made = Changes.bind(null) as unknown as new () => Changes;
export function none(): void { d = undefined; }
export function clear(): void { e = undefined; }
export function theirs(): number { if (d === undefined) return 0; new Error("a"); new Map(); const s: string = d; return s.length; }
export function ours(): number { if (d === undefined) return 0; new Mine(); const s: string = d; return s.length; }
export function made(): number { if (e === undefined) return 0; new Made(); const s: string = e; return s.length; }

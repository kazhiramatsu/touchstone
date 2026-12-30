// open: 11:109, 11:131, 12:127, 12:149, 13:130, 13:152
// as a library
// Callers may hand over any function that they have got from the module as one that asserts something, for TypeScript lets them, and what `bind` has made of a guard as a guard.
let a: string | undefined = "a", b: string | undefined = "b", c: string | undefined = "c", d: string | undefined = "d";
type Holds = (x: unknown) => asserts x is string;
export function log(_x: unknown): void { a = undefined; }
export function boom(_x: unknown): never { b = undefined; throw "boom"; }
const raw = (x: unknown): x is string => { c = undefined; return typeof x === "string"; };
export const bound: (x: unknown) => x is string = raw.bind(null);
export function two(_x: unknown, _y: () => void): void { d = undefined; }
export function afterLog(x: unknown, holds: Holds): number { if (a === undefined) return 0; holds(x); const s: string = a; return s.length; }
export function afterBoom(x: unknown, holds: Holds): number { if (b === undefined) return 0; try { holds(x); } catch {} const s: string = b; return s.length; }
export function afterBound(x: unknown, is: (x: unknown) => x is string): number { if (c === undefined || !is(x)) return 0; const s: string = c; return s.length; }
export function afterNone(x: unknown, holds: Holds): number { if (d === undefined) return 0; holds(x); const s: string = d; return s.length; }

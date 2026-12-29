// in part: 8:14, 8:18
// as a library
// Two sides that have found the same of a part, and beside it one of so many things each: one of them twice on the one side, and on the other one more that is not among them.
const isA = (x: any): boolean => x instanceof Date && typeof x.p === "string", isB = (x: any): boolean => x instanceof Map && typeof x.p === "string", isC = (x: any): boolean => x instanceof Set && typeof x.p === "string";
function first(x: any, k: number): boolean { switch (k) { case 1: return isA(x); case 2: return isB(x); case 3: return isA(x); } return false; }
function second(x: any, k: number): boolean { switch (k) { case 1: return isA(x); case 2: return isB(x); case 3: return isC(x); } return false; }
function either(x: any, k: number, j: number): x is Date | Map<unknown, unknown> { if (j > 1) return first(x, k); else return second(x, k); }
export const f = (x: unknown, k: number, j: number): Date | Map<unknown, unknown> | undefined => (either(x, k, j) ? x : undefined);
function same(x: any, k: number, j: number): x is Date | Map<unknown, unknown> { if (j > 1) return first(x, k); else return first(x, k + 1); }
export const g = (x: unknown, k: number, j: number): Date | Map<unknown, unknown> | undefined => (same(x, k, j) ? x : undefined);

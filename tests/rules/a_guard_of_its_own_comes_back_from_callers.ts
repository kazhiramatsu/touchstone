// open: 11:108, 14:126
// as a library
// A guard of a caller's changes nothing. One of the module's own that they hand back may.
interface Big { readonly big: true; readonly by: number }
let a: string | undefined = "a", b: string | undefined = "b", d: string | undefined = "d";
export function setA(): void { a = undefined; }
export const quiet = (x: unknown): x is Big => typeof x === "object" && x !== null && "big" in x && x.big === true && "by" in x && typeof x.by === "number";
export const nothingIsChanged = (x: unknown, is: (x: unknown) => x is Big): number => (a !== undefined && is(x) ? a.length : 0);

export function loud(x: unknown): x is Big { b = undefined; return typeof x === "object" && x !== null && "big" in x && x.big === true && "by" in x && typeof x.by === "number"; }
export const oneOfOurs = (x: unknown, is: (x: unknown) => x is Big): number => (b !== undefined && is(x) ? b.length : 0);

export class Has { isText(x: unknown): x is string { d = undefined; return typeof x === "string"; } }
export const byAMethod = (x: unknown, by: { isText(x: unknown): x is string }): number => (d !== undefined && by.isText(x) ? d.length : 0);

export const norByAMethod = (x: unknown, by: { isBig(x: unknown): x is Big }): number => (a !== undefined && by.isBig(x) ? a.length : 0);

nothingIsChanged({ big: true, by: 1 }, quiet);

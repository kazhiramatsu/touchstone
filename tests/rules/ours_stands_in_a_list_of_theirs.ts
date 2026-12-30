// open: 10:1, 10:1
// as a library
// The elements of a list that callers hand over may be things of the module's: what these have for it runs when a text is made of the list.
let last: { a: string | number } | undefined;
const change = (): string => { if (last) last.a = 1; return ""; };
type X = { a: string | number };
export function put(x: X): string { last = x; return ""; }
class Shown { n = 1; toString(): string { return change(); } }
export function shown(): Shown { return new Shown(); }
export function parts(x: X, os: { n: number }[]): string { return typeof x.a === "string" && !`${os}` ? x.a : ""; }

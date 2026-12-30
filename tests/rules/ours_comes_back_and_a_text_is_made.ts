// open: 10:1, 10:1, 13:1, 13:1, 14:1, 14:1, 16:1, 16:1, 18:1, 18:1
// as a library
// Nothing of a caller's runs when a text or a number is made of what they hand over. What they hand over may be a thing of the module's: what that has for it runs.
let last: { a: string | number } | undefined;
const change = (): string => { if (last) last.a = 1; return ""; };
type X = { a: string | number };
export function put(x: X): string { last = x; return ""; }
class Late extends Date { override valueOf(): number { change(); return super.valueOf(); } }
export function late(): Date { return new Late(0); }
export function added(x: X, d: Date): string { return typeof x.a === "string" && !+d ? x.a : ""; }
class Shown { n = 1; toString(): string { return change(); } }
export function shown(): Shown { return new Shown(); }
export function texted(x: X, o: { n: number }): string { return typeof x.a === "string" && !`${o}` ? x.a : ""; }
export function joined(x: X, o: object): string { return typeof x.a === "string" && ![o].join() ? x.a : ""; }
export function primitive(): object { return { [Symbol.toPrimitive]: change }; }
export function worded(x: X, o: object): string { return typeof x.a === "string" && !String(o) ? x.a : ""; }
export function list(): number[] { const e = [1]; e.join = change; return e; }
export function each(x: X, ns: number[]): string { return typeof x.a === "string" && !`${ns}` ? x.a : ""; }

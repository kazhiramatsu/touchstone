// open: 9:1, 9:1, 12:1, 12:1, 14:1, 14:1, 16:1, 16:1, 17:1, 18:1, 18:1
// as a library
// A method of a date, a map, a set, a list or a promise that callers hand over calls nobody. What they hand over may be one that the module has made, with a method of its own: that one runs.
let last: { a: string | number } | undefined;
const change = (): number => { if (last) last.a = 1; return 0; };
type X = { a: string | number };
export function put(x: X): string { last = x; return ""; }
export function dated(): Date { const e = new Date(0); e.getTime = change; return e; }
export function asked(x: X, d: Date): string { return typeof x.a === "string" && !d.getTime() ? x.a : ""; }
class Counted extends Map<string, number> { override get(k: string): number | undefined { change(); return super.get(k); } }
export function counted(): Map<string, number> { return new Counted(); }
export function got(x: X, m: ReadonlyMap<string, number>): string { return typeof x.a === "string" && !m.get("a") ? x.a : ""; }
export function named(): Set<string> { const e = new Set<string>(); e.has = () => { change(); return true; }; return e; }
export function had(x: X, s: Set<string>): string { return typeof x.a === "string" && s.has("a") ? x.a : ""; }
export function listed(): number[] { const e = [1]; e.push = change; return e; }
export function pushed(x: X, ns: number[]): string { return typeof x.a === "string" && !ns.push(1) ? x.a : ""; }
export function promised(): Promise<number> { const p = Promise.resolve(1); p.finally = () => { change(); return p; }; return p; }
export function waited(x: X, p: Promise<number>): string { return typeof x.a === "string" && p.finally(() => { }) ? x.a : ""; }

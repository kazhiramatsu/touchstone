// as a library
// What the module has made and callers hand back has the library's own methods, where the module puts none there: none of it runs anything of the module's between a test and the next read.
let last: { a: string | number } | undefined;
const change = (): number => { if (last) last.a = 1; return 0; };
type X = { a: string | number };
export function put(x: X): string { last = x; return ""; }
export function changed(): number { return change(); }
export function dated(): Date { return new Date(0); }
export function asked(x: X, d: Date): string { return typeof x.a === "string" && !d.getTime() && !`${d}` ? x.a : ""; }
class Kept extends Map<string, number> { more(): number { return change(); } }
export function kept(): Kept { return new Kept(); }
export function got(x: X, m: ReadonlyMap<string, number>): string { return typeof x.a === "string" && !m.get("a") ? x.a : ""; }
/** (no map: it has another method under the name) */
class Store { get(_: string): number { return change(); } }
export function store(): Store { return new Store(); }
export function listed(): number[] { return [1]; }
export function pushed(x: X, ns: number[]): string { return typeof x.a === "string" && ns.push(1) && ns.join() ? x.a : ""; }
export function promised(): Promise<number> { return Promise.resolve(1); }
export function waited(x: X, p: Promise<number>): string { return typeof x.a === "string" && p.finally(() => { }) ? x.a : ""; }

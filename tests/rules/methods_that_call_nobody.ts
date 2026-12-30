// open: 5:1, 13:1, 13:1, 14:1, 14:1, 15:1, 15:1, 16:1, 16:1, 17:1, 17:1, 18:1, 18:1, 20:1, 20:1, 21:1, 21:1, 21:105
// as a library
// Between a test of what a caller hands over and the next read a method of theirs may run, and change it. A method of a list, a map, a set, a date or a pattern runs nothing but what
// it is given, and what the program itself has put there.
let last: { a: string | number } | undefined;
const change = (): number => { if (last) last.a = 1; return 0; }, hidden: any = { change, text: { toString(): string { change(); return ""; } } };
export class Named { name = "n"; toString(): string { change(); return this.name; } }
type X = { a: string | number };
export function list(x: X, ys: number[]): string { return typeof x.a === "string" && ys.includes(1) && ys.slice(1).length && ys.push(1) && ys.join() && ys.some((y) => y > 1) ? x.a : ""; }
export function sorted(x: X, ys: string[], ns: readonly Named[], t: [number, string]): string { return typeof x.a === "string" && ys.sort().length && t.includes(1) && ns.toSorted((a, b) => a.name.length - b.name.length).length ? x.a : ""; }
export function others(x: X, m: ReadonlyMap<string, number>, s: Set<number> | undefined, d: Date, r: RegExp): string { return typeof x.a === "string" && m.get("a") && s?.has(1) && s.add(2) && d.getTime() > 1 && r.test("a") ? x.a : ""; }
export function some<T extends number[]>(x: X, ys: T): string { return typeof x.a === "string" && ys.indexOf(1) > 0 ? x.a : ""; }
export function theirOwn(x: X, y: { has(n: number): boolean }): string { return typeof x.a === "string" && y.has(1) ? x.a : ""; }
export function given(x: X, ys: number[], y: (n: number) => boolean): string { return typeof x.a === "string" && ys.some(y) ? x.a : ""; }
export function names(x: X, ys: Named[]): string { last = x; return typeof x.a === "string" && ys.join() ? x.a : ""; }
export function inOrder(x: X, ys: Named[]): string { last = x; return typeof x.a === "string" && ys.sort().length ? x.a : ""; }
export function eachOfAList(x: X, ys: number[]): string { last = x; if (typeof x.a !== "string") return ""; ys.forEach(hidden.change); return x.a; }
export function eachOfASet(x: X, ys: Set<number>): string { last = x; if (typeof x.a !== "string") return ""; ys.forEach(hidden["change"]); return x.a; }

export function next(x: X, i: Iterator<number>): string { return typeof x.a === "string" && i.next().done ? x.a : ""; }
export function onADate(x: X, d: Date): string { last = x; return typeof x.a === "string" && d.setHours(hidden.text) ? x.a : ""; }
export function ofAType<T extends Map<string, number>>(x: X, m: T): string { return typeof x.a === "string" && m.has("a") ? x.a : ""; }

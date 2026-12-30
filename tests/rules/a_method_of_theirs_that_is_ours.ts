// open: 9:1, 9:1, 10:1, 10:1
// in part: 8:1
// as a library
// The program has put functions of its own in place of methods of what callers hand over: those run then, by another name too.
let last: { a: string | number } | undefined;
const change = (): number => { if (last) last.a = 1; return 1; };
type X = { a: string | number };
export function put(m: Map<string, number>, r: RegExp): void { m.get = change; r.exec = (): null => { change(); return null; }; }
export function asked(x: X, m: Map<string, number>): string { last = x; return typeof x.a === "string" && m.get("a") ? x.a : ""; }
export function tested(x: X, r: RegExp): string { last = x; return typeof x.a === "string" && !r.test("a") ? x.a : ""; }

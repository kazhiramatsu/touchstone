// open: 8:1, 8:1
// in part: 7:1
// as a library
// `test` asks for `exec`, and that may be one that the program has put there.
let last: { a: string | number } | undefined;
type X = { a: string | number };
export function put(r: RegExp): void { r.exec = (): null => { if (last) last.a = 1; return null; }; }
export function tested(x: X, o: { r: RegExp }): string { last = x; return typeof x.a === "string" && !o.r.test("a") ? x.a : ""; }

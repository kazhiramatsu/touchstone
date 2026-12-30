// open: 7:1, 7:1, 7:100
// as a library
// What a pattern looks for something in is made a text first. That runs what the object has for it, which may change what was tested before.
let last: { a: string | number } | undefined;
const change = (): number => { if (last) last.a = 1; return 0; }, hidden: any = { text: { toString(): string { change(); return ""; } } };
type X = { a: string | number };
export function made(x: X, r: RegExp): string { last = x; return typeof x.a === "string" && r.test(hidden.text) ? x.a : ""; }

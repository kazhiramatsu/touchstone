// open: 6:1, 6:1
// as a library
// A list of anything may have one of the module's own things in it, whose `toString` runs when the list is made a text.
let last: { a: string | number } | undefined;
export class Named { name = "n"; toString(): string { if (last) last.a = 1; return this.name; } }
export function joined(x: { a: string | number }, ys: any[]): string { last = x; return typeof x.a === "string" && ys.join() ? x.a : ""; }

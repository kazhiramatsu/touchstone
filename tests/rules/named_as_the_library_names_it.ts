// open: 9:22, 10:1, 10:1
// in part: 6:7
// as a library
// The class of the program's that has the name of one of the library's is another: of one below it a method may be the program's.
let last: { a: string | number } | undefined;
const Sets = Set;
export class Loud { static make(): Own.Set { return new Louder(); } }
namespace Own { export class Set extends Sets<number> { } }
class Louder extends Own.Set { override has(n: number): boolean { if (last) last.a = 1; return super.has(n); } }
export function asked(x: { a: string | number }, s: Own.Set): string { last = x; return typeof x.a === "string" && s.has(1) ? x.a : ""; }
// nobody calls: 9:41

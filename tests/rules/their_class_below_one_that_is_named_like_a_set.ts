// open: 8:1, 8:1
// in part: 6:7
// as a library
// A class of the program's may have the name of one of the library's. Callers extend it, and `has` of theirs may change what has been tested in front of it.
type X = { a: string | number };
const Sets = Set;
namespace Own { export class Set extends Sets<number> { } }
export function asked(x: X, s: Own.Set): string { return typeof x.a === "string" && s.has(1) ? x.a : ""; }

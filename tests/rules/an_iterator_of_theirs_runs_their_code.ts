// open: 5:1, 5:1
// as a library
// `next` of an iterator is a method of theirs, though the library has declared it: it may change what has been tested in front of it.
type X = { a: string | number };
export function next(x: X, i: Iterator<number>): string { return typeof x.a === "string" && i.next().done ? x.a : ""; }

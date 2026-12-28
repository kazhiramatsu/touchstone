// open: 5:1, 5:1, 5:79, 5:79
// as a library
// Of code that nobody knows nothing is taken for granted: its arrays may have a `join` of their own.
declare function got(): unknown;
export function joined(): string { const x = got(); return Array.isArray(x) ? x.join() : ""; }

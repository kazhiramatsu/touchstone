// open: 4:1, 4:1, 4:76, 4:113, 4:113
// as a library
// Of code that nobody knows nothing is taken for granted: its arrays may have a `join` of their own. (`window` has more in it than its type tells.)
export function joined(): string { const x: unknown = window.Object.values({ a: 1 }); return Array.isArray(x) ? x.join() : ""; }

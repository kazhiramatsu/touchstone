// open: 4:13, 4:14, 4:41, 4:41, 5:1, 5:1, 5:21, 5:73, 5:118, 5:130, 6:1, 6:1, 6:22, 6:74, 6:74, 6:121, 6:133, 7:1, 7:1, 7:23, 7:75, 7:125, 7:137
// as a library
// A list that is no list of numbers may become one: what was said of it by `every` holds until something is stored in it or taken out.
const all = (xs: unknown[]): boolean => xs.every((x) => typeof x === "number");
export function pop(xs: unknown[]): string { if (all(xs)) return "all"; xs.pop(); if (!all(xs)) return "none"; const n: string = 1 as never; return n; }
export function fill(xs: unknown[]): string { if (all(xs)) return "all"; xs.fill(1); if (!all(xs)) return "none"; const n: string = 2 as never; return n; }
export function clear(xs: unknown[]): string { if (all(xs)) return "all"; xs.length = 0; if (!all(xs)) return "none"; const n: string = 3 as never; return n; }

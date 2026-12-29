// open: 4:1, 4:1, 4:1, 4:83
// as a library
// An array has its methods from the library as long as the program puts nothing in place of one.
export function joined(xs: string[]): string { xs.join = (() => 5) as any; return xs.join(""); }

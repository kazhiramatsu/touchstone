// open: 3:14, 3:21
// as a library
export const text = (x: string | { a: string }): string => (x instanceof Object ? x.a : x);

// open: 7:14, 7:20, 7:66, 8:14, 8:22, 8:70, 9:14, 9:23, 9:90, 10:14, 10:23, 10:100
// as a library
// What callers have got from the module they may hand back within a thing of their own: that is one object, whatever it is found by.
type T = { n: number }; type Has = { c: T; v: unknown };
const own: T = { n: 1 }, other: T = { n: 2 }, kept: T = { n: 3 };
export const get = (): T => own; export const give = (f: (x: T) => void): void => f(other);
export const got = (x: Has): number => { if (x.c === own) return x.v as number; return 1; };
export const given = (x: Has): number => { if (x.c === other) return x.v as number; return 1; };
export const called = (f: () => Has): number => { const x = f(); if (x.c === own) return x.v as number; return 1; };
export const within = (x: { a: { b: Has } }): number => { const y = x.a.b; if (y.c === own) return y.v as number; return 1; };
export const keep = (x: Has): number => { const n = x.c === kept ? 1 : 2; return n; };

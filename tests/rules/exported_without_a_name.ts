// open: 5:16, 5:24, 5:44, 5:68
// as a library
// A class that is exported without a name is one like any other: callers make instances of it, and call its methods.
class A { v = 1n; }
export default class { v: A = "no" as any; m(x: A): string { const y: string = x as any; return y; } n(x: A): bigint { return x.v; } }
// nobody calls: 4:1

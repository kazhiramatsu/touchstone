// open: 7:1, 7:1, 7:86, 7:98
// as a library
// `Foo<R, R>` is another type than `Foo<R, S>`, though each of them is only known to be one of two names.
type Name = "x" | "y";
type Foo<A extends Name, B extends Name> = { readonly tag: A; readonly v: { readonly x: string; readonly y: string }[Exclude<A, B>] | number };
export function first<R extends Name>(x: Foo<R, R>): number { return x.v; }
export function second<R extends Name, S extends Name>(x: Foo<R, S>): number { const n: number = x.v as number; return n; }

// open: 6:14, 6:24, 6:124, 6:136, 7:14, 7:20, 7:124, 7:136, 8:14, 8:26, 8:130, 8:142
// as a library
// A guard of a caller's that says no to a thing says so of what is of its type. What the type is written as here may be more: another text than the pattern, a map with something else in
// it, a type parameter that asks for more than what it extends. (What is told apart by a tag, or by a name that the other has to have, is.)
type Is<T> = (x: unknown) => x is T;
export const pattern = (x: { s: string } | number, is: Is<{ s: `foo_${string}` }>): number => { if (is(x)) return 0; const n: number = x as number; return n; };
export const map = (x: Map<string, unknown> | number, is: Is<Map<string, number>>): number => { if (is(x)) return 0; const n: number = x as number; return n; };
export const parameter = <T extends { a: number }>(x: { a: number } | number, is: Is<T>): number => { if (is(x)) return 0; const n: number = x as number; return n; };
interface A { readonly kind: "a"; readonly a: string; run(x: string): void }
interface B { readonly kind: "b"; readonly b: number }
export const tag = (x: A | B, is: Is<A>): number => { if (is(x)) return x.a.length; const n: number = (x as B).b; return n; };
export const name = (x: Map<string, number> | { m: 1 }, is: Is<Map<string, number>>): number => { if (is(x)) return x.size; const n: 1 = (x as { m: 1 }).m; return n; };

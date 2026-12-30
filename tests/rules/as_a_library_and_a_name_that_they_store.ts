// open: 8:38, 8:60
// as a library
// What callers store under a name of a dictionary that the module has given them is of the type that this tells of, and of no other.
export class A { one = 1; }
class Mine extends A { two = 2; }
export const named: { [k: string]: A } = { a: new Mine() };
export const kept: { readonly [k: string]: A } = { a: new Mine() };
export function look(): void { const m: Mine | undefined = named["a"] as Mine | undefined, k: Mine | undefined = kept["a"] as Mine | undefined; }

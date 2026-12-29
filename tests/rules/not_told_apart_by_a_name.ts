// open: 5:1, 5:1, 5:78, 6:1, 6:1, 6:23, 6:128, 7:1, 7:1, 7:23, 7:146, 8:1, 8:1, 8:131, 9:1, 9:1, 9:74, 10:14, 10:22, 10:78, 11:14, 11:19, 11:63, 12:14, 12:22, 12:75, 13:19, 13:66, 14:14, 15:1, 15:1, 15:25, 15:64, 15:64, 15:98
// as a library
// Nothing is told by a name that the module itself has put there or taken away, that may be there with undefined in it, or that no other type of a union has.
type U = { a: string; c: 1 } | { b: number };
export function put(x: U): number { (x as any).a = "z"; if ("a" in x) return x.c; return 1; }
export function taken(x: { a: string } | { b: number }): string | number { delete (x as any).a; if ("a" in x) return 1; return x.b; }
export function byAny(x: { a: string } | { b: number }, y: any): string | number { const z: any = x; delete z[y]; if ("a" in x) return 1; return x.b; }
export function empty(x: { a: string | undefined } | { b: number }): string | number | undefined { if ("a" in x) return 1; return x.b; }
export function alone(x: { b: number }, y: U): "no" { return "a" in x ? (x as never) : "a" in y ? "no" : "no"; }
export const under = (x: { [k: string]: number }): "a" => ("a" in x ? "a" : (x as never));
export const of = <V>(x: { a: V }): "a" => ("a" in x ? "a" : (x as never));
export const every = (x: { a: number }): "a" => ("toString" in x ? "a" : (x as never));
class P { #p = 1; static is(x: P): "a" { return #p in x ? "a" : (x as never); } }
export const is = P.is, make = (): P => new P();
export function shorter(x: [string] | [string, number]): "a" { x.pop(); return "0" in x ? "a" : (x as never); }
// (nobody asks which type of the union that is)
export const lone = (x: { z: number }, y: { q: 1 } | { z: number }): boolean => "q" in x && y !== undefined;

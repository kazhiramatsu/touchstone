// open: 7:1, 7:1, 7:1
// as a library
// What one function has kept another gives back: the module makes no set itself, and the caller's is none of what is said there.
class A { v = 1n; }
class B { w = "b"; }
let saved: any = 1n;
export function gives(): Set<B> { return saved; }
export function keeps(x: Set<A>): void { saved = x; }
export class C { private at(x: ReadonlyMap<string, A>): Map<string, bigint> { return this.at(x as Map<string, A>); } get none(): Set<() => A> { return this.none; } }
// nobody calls: 4:1, 5:1, 9:26

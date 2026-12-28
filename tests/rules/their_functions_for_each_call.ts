// open: 8:1, 8:1, 8:61, 8:68, 9:1, 9:1, 9:59, 9:66, 17:77, 17:118, 21:14, 21:36, 22:9, 22:22, 22:33, 22:55, 22:143, 22:156, 27:9, 27:53
// in part: 15:1, 15:22, 15:71, 16:47
// as a library
// A function of a caller's that has type parameters of its own, or several signatures, keeps to its type for each call: it gives what that says for this
// one, and calls what it is handed with that. But no function can give a `T` of which nothing that it is handed says what it is: that is a cast.
class A { a = 1; } class B { b = "x"; }
export function id(f: <T>(x: T) => T): A { const x: A = f(new A()); const n: number = f(1); void n; return x; }
export function get(s: { get<T>(k: string): T }): A { const x: A = s.get<A>("k"); return x; }
export function make(s: { make<T>(k?: T): T }): A { const x: A = s.make(); return x; }
export interface List<T> { map<U>(f: (x: T) => U): List<U>; first(): T; fold<U>(f: (u: U, x: T) => U, u: U): U; forEach(f: (x: T, i: number) => void): void }
export function lists(l: List<A>): string {
  const m: List<B> = l.map((a) => { const y: A = a; void y; return new B(); }); const b: B = m.first(); const n: number = l.fold((u, x) => u + x.a, 0);
  l.forEach((a, i) => { const y: A = a; const j: number = i; void y; void j; }); return b.b + n;
}
export function next(p: PromiseLike<A>): PromiseLike<number> { return p.then((x: A) => x.a); }
export async function each(p: Promise<A> | A, q: PromiseLike<A>): Promise<number> { const x: A = await p, y: A = await q; return p instanceof A ? p.a : p.then((z) => z.a + x.a + y.a); }
export function wrong(f: <T>(x: T, g: (y: T) => string) => T): void { const s: number = f("a" as any, (y) => { const z: number = y; return "" + z; }); void s; }
export function mine<T>(f: (x: T) => T, x: T): T { const y: T = f(x); return y; }
export type H<T> = (x: T) => void; export interface G<T> { give(): T } export interface W<T> { on: H<T> }
export function hid(o: { on<T>(k: string, f: H<T>): void; ev<T>(f: (x: T) => void, g: G<T>): void; w<T>(w: W<T>): T; rest<T>(...xs: T[]): T }): void {
  o.on("a", (x: number) => { const h1: number = x; void h1; }); o.ev((x: number) => { const h2: number = x; void h2; }, { give: () => 1 });
  const h3: number = o.w({ on: (x: number) => { const h4: number = x; void h4; } }); void h3; const h5: number = o.rest(1, 2); void h5; const h6: number = o.rest(); void h6;
}
export interface Two { twice(f: (x: string) => void): string; twice(f: (x: number) => void, ...more: ((x: bigint) => void)[]): number }
export function two(t: Two): void {
  const s1: string = t.twice((x) => { const s2: string = x; void s2; }); const s3: number = t.twice((x: number) => { const s4: number = x; void s4; }, (x) => { const s5: bigint = x; void s5; });
  const s6: string = t.twice((x: number) => { const s7: string = x as any; void s7; }) as any; void s1; void s3; void s6;
}

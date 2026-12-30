// open: 8:152, 27:189, 29:194, 31:56, 32:155, 33:93, 33:155, 34:161, 34:191, 34:223, 34:300, 34:361, 38:1, 38:1, 39:1, 39:1, 40:1, 40:1, 44:1
// in part: 20:29, 29:29, 29:57, 34:35, 34:210, 34:237
// as a library
// What a caller hands over to be gone through or waited for gives what its type says, and what the program puts there they get at.
class A { a = 1n; }
export function* relay(xs: Iterable<bigint, string, bigint>): Generator<bigint, string, bigint> { const last = yield* xs; const s: string = last; return s; }
export function* list(xs: bigint[]): Generator<bigint, undefined> { const u = yield* xs; const v: undefined = u; return v; }
export function* either(xs: Iterable<A, string> | A[]): Generator<A, void> { const last = yield* xs; const s: string | undefined = last; void s; const t: string = last as any; void t; }
export function sum(xs: Iterable<bigint>): bigint { let s = 0n; for (const x of xs) { const y: bigint = x; s += y; } return s; }
export function all(xs: Iterable<A>): A[] { const ys: A[] = [...xs]; ys.push(...Array.from(xs)); return ys; }
export function set(xs: Iterable<A>): Set<A> { const s = new Set(xs); for (const x of s) { const y: A = x; void y.a; } return s; }
export function map(xs: Iterable<readonly [string, A]>): A | undefined { const m = new Map(xs); const y: A | undefined = m.get("a"); return y; }
export function step(it: Iterator<A, string>): A | string { const r = it.next(); if (r.done) { const s: string = r.value; return s; } const y: A = r.value; return y; }
export function end(it: Iterator<A, string>): string { const r = it.return?.("x"); if (r?.done) { const s: string = r.value; return s; } return ""; }
export function made(m: Generator<A, string, number>): string { const r = m.next(1); if (!r.done) { const y: A = r.value; void y; return ""; } const s: string = r.value; return s; }
export function each(m: IterableIterator<A>): A[] { return [...m]; }
export function kept(m: Map<string, A>): bigint { let s = 0n; m.forEach((x, k) => { const y: A = x, l: string = k; s += y.a + BigInt(l.length); }); const x = m.get("a"); if (x) s += x.a; for (const [k, y] of m) { const l: string = k, z: A = y; s += z.a + BigInt(l.length); } return s; }
export function held(m: ReadonlySet<A>): A[] { for (const x of m) void x.a; return [...m]; }
export async function later(p: Promise<A>): Promise<bigint> { const x: A = await p; return x.a; }
export async function maybe(p: PromiseLike<A> | A | undefined): Promise<bigint> { const x: A | undefined = await p; return x ? x.a : 0n; }
export async function lists(p: Promise<A>[]): Promise<bigint> { let s = 0n; for (const x of await Promise.all(p)) { const y: A = x; s += y.a; } return s; }
export function chained(p: Promise<A>): Promise<bigint> { return p.then((x) => { const y: A = x; return y.a; }); }
export async function called(f: () => Promise<A>): Promise<bigint> { const x: A = await f(); return x.a; }
export async function awaited(xs: AsyncIterable<A>): Promise<bigint> { for await (const x of xs) { const y: A = x; return y.a; } return 0n; }
export async function both(xs: AsyncIterable<A> | Iterable<A>): Promise<bigint> { for await (const x of xs) { const y: A = x; return y.a; } return 0n; }
export async function* again(xs: AsyncIterable<A, string>): AsyncGenerator<A, string> { const last = yield* xs; const s: string = last; return s; }
export async function itself(x: A, xs: A[], f: () => A, r: Record<string, A>): Promise<A> { const y: A = await x, ys: A[] = await xs, g: () => A = await f, q: Record<string, A> = await r, z: A = ys[0]!; void [z, q]; return y.a ? y : g(); }
// (a name that the type of either part has is the type's, whatever stands first)
export async function parts(x: A & PromiseLike<string>, y: PromiseLike<string> & { b: A }): Promise<void> { const s: string = (await x) as any, t: string = (await y) as any; void [s, t]; const a: A = (await x) as any; void a; }
class T { then(r: (x: string) => void): void { r("a"); } }
export async function own(x: T): Promise<void> { const y: T = (await x) as any; void y; }
export async function rejected(p: Promise<A>, xs: AsyncIterable<A>): Promise<void> { try { await p; for await (const y of xs) void y; } catch (e) { const y: A = e as any; void y; } }
export function lies(m: Map<string, A | undefined>, xs: Iterable<A | string>): void { const x: A = m.get("a") as any; void x; for (const y of xs) { const z: A = y as any; void z; } }
export async function lies2(x: A, o: { p: Promise<A>; q: PromiseLike<string> }, xs: AsyncIterable<A | string>, ys: Iterable<A | bigint>): Promise<void> { const a: string = (await x) as any, b: string = (await o.p) as any, c: A = (await o.q) as any; void [a, b, c]; for await (const y of ys) { const z: A = y as any; void z; } for await (const y of xs) { const z: A = y as any; void z; } }
// What the program puts into what is theirs they find there, and call.
let v: bigint | undefined = 1n, w: bigint | undefined = 1n, z: A | undefined = new A();
export function put(m: Map<string, () => void>, s: Set<() => void>, o: Map<string, { f(): void }>): void { m.set("a", () => { v = undefined; }); s.add(() => { w = undefined; }); o.set("q", { f() { z = undefined; } }); }
export function got(): bigint { return v!; }
export function got2(): bigint { return w!; }
export function got3(): A { return z!; }
export interface Opt { f?(x: string): bigint; g?: ((x: string) => string) | null }
export function opt(m: Opt): bigint { const r = m.f?.("a"), q: bigint | undefined = r, t: string | undefined = m.g?.("b"); void t; return q ?? 0n; }
// (what a promise of theirs gives is theirs still when the program has put something into it)
export async function gave(p: Promise<{ n: bigint }>): Promise<void> { (await p as any).n = "a"; }
// nobody calls: 30:11

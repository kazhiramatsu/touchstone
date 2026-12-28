// open: 6:1, 7:1, 8:1, 9:1, 10:1, 11:1, 12:1, 13:1, 14:1, 15:1, 16:1, 16:1, 17:1, 17:1, 18:1, 19:1, 20:1, 21:26, 22:14, 22:14, 26:71, 32:1, 32:1, 33:63, 34:1, 34:1, 35:83, 35:146, 35:161
// as a library
// What stands in a map, a set, a promise, an iterator that the module gives a caller has to be what the type says is there: they take it out.
// in part: 11:1, 14:1, 20:95, 27:1
class A { a = 1n; } class C { c = 1n; }
export function map(): Map<string, number> { return new Map([["a", "b" as any]]); }
export function keys(): Map<string, bigint> { return new Map([[undefined as any, 1n]]); }
export function set(): Set<number> { return new Set([undefined as any]); }
export async function async(): Promise<number> { return "a" as any; }
export function promise(): Promise<bigint> { return Promise.resolve(1 as any); }
export function like(): PromiseLike<number> { return Promise.resolve("a") as any; }
export function within(): Promise<Map<string, string>> { return Promise.resolve(new Map([["a", 1 as any]])); }
export function iterator(): Iterator<number> { return { next(): any { return { value: "x", done: false }; } } as any; }
export function iterable(): Iterable<number> { return ["a"] as any; }
export function* yields(): Iterable<string> { yield 1 as any; }
export function* generator(): Generator<number, string> { yield "a" as any; return undefined as any; }
export async function* asyncGenerator(): AsyncGenerator<number, string> { yield "a" as any; return undefined as any; }
export async function* asyncIterable(): AsyncIterable<number> { yield "a" as any; }
export function values(): IterableIterator<number> { return ["a" as any].values(); }
export function ends(): Iterable<bigint, string> { return { [Symbol.iterator]: () => ({ next: () => ({ value: 1 as any, done: true }) }) }; }
export function told(cb: (m: Map<number, A>) => void): void { cb(new Map([[1, "a" as any]])); }
export const all: { m: Map<string, A>; s: Set<A> } = { m: new Map([["a", 1 as any]]), s: new Set([1 as any]) };
// and these are right
export function right(): Map<string, C> { return new Map([["a", new C()]]); }
export async function rights(): Promise<A> { return new A(); }
export function* yielded(): Generator<bigint, string, bigint> { const x: bigint = yield 1n; void x; return "a"; }
export function listed(): Iterable<bigint> { return [1n]; }
export function both(): Map<string, bigint[]> | Set<string> { return new Set(["a"]); }
// A caller calls what it finds, with what the type says, and hands on what it may.
let v: bigint | undefined = 1n, w: bigint | undefined = 1n;
export function functions(): Map<string, (x: bigint) => void> { return new Map([["a", (x: bigint) => { const y: bigint = x; void y; v = undefined; }]]); }
export function got(): bigint { return v!; }
export function* handed(): Generator<bigint, void, A> { const x: A = yield 1n; void x; w = undefined; }
export function got2(): bigint { return w!; }
export function takes(): Iterator<bigint, void, A> { return { next(x?: A) { const y: A = x!; void y; return { value: 1n, done: false }; }, throw(e?: A) { const y: A | undefined = e; void y; return { value: undefined, done: true }; } }; }

// open: 20:39, 21:27
// as a library
// What a function takes is not asked for where its type says nothing of that: there stands a type parameter, or `any`. Each call is asked whether it is what the function takes.
export class Box<T> { items: T[] = []; add(x: T): this { this.items.push(x); return this; } each(f: (x: T) => void): void { for (const x of this.items) f(x); } }
export const texts = (): Box<string> => new Box<string>().add("a");
function shown<A extends unknown[]>(f: (...args: A) => void): (...args: A) => void { return (...args) => { f(...args); }; }
export function show(f: (a: string, b: number) => void): void { shown(f)("a", 1); }
interface Has { id: number }
function byId<T extends Has>(xs: readonly T[], f: (x: T) => string): string[] { return xs.map((x) => f(x)); }
export interface Item extends Has { name: string }
export function names(xs: Item[], f: (x: Item) => string): string[] { return byId(xs, f); }
export function called(xs: any[], f: (x: number) => void): void { xs.push(1); [2 as any].forEach(f); }
export function theirs<T>(f: (x: T) => number, x: T, o: { g(x: T): number }): number { return f(x) + o.g(x); }
function pairs<A, B>(f: (...ab: [A, B]) => void, a: A, b: B): void { f(a, b); }
export function pair(f: (a: string, b: number) => void): void { pairs(f, "a", 1); }
export interface Both<T> { (x: T): number; n: number }
export async function both<T>(f: Both<T>, x: T): Promise<number> { const got: unknown = await f; void got; return f(x) + f.n; }
// (but here)
function wrong<T>(xs: readonly T[], f: (x: T) => string): string[] { return xs.map(() => f(1 as any)); }
export function bad(xs: string[], f: (x: string) => string): string[] { return wrong(xs, f); }
export function worse(f: (x: boolean) => void): void { ["a" as any].forEach(f); }

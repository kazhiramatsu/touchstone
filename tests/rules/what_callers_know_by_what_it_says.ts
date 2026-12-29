// as a library
// Whoever gets one of these finds out which it is, and does with it what that type says: a `{ ok: true }` is given no `error`.
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const map = <T, U, E>(r: Result<T, E>, f: (t: T) => U): Result<U, E> => (r.ok ? { ok: true, value: f(r.value) } : r);
export type Said = { x: number; e?: undefined } | { e: string };
export const said = (n: number): Said => (n > 0 ? { x: n } : { e: "neg" });
export const read = (s: Said): string => (s.e === undefined ? s.x.toFixed() : s.e.trim());
export type Either = { x: number; e: null } | { x: null; e: string };
let last: Either = { x: 1, e: null };
export const get = (): Either => last;
export const text = (): string => (last.e === null ? last.x.toFixed() : last.e.trim());
export const set = (s: Either): void => { last = s; };
export type Tree = { t: "leaf"; v: number } | { t: "node"; l: Tree; r: Tree };
export const leaf = (v: number): Tree => ({ t: "leaf", v });
export const node = (l: Tree, r: Tree): Tree => ({ t: "node", l, r });
export const sum = (t: Tree): number => (t.t === "leaf" ? t.v : sum(t.l) + sum(t.r));
enum Kind { One, Two }
export type Kinds = { k: Kind.One; x: number } | { k: Kind.Two; y: string } | string;
export const kinds = (n: number): Kinds => (n > 0 ? { k: Kind.One, x: n } : n < 0 ? { k: Kind.Two, y: "" } : "");
class A { get kind(): "a" { return "a"; } f(x: number): number { return x; } }
class B { readonly kind = "b"; g(x: string): number { return x.length; } }
export const make = (n: number): A | B => (n ? new A() : new B());
export type Nulls = { e: null; x: number } | { e: string; y: number };
export const nulls = (n: number): Nulls => (n > 0 ? { e: null, x: n } : { e: "neg", y: n });
export type Late = { x: string } | { v: 1; x: number };
export const late = (): Late => ({ x: "a" });

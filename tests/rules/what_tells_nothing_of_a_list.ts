// as a library
// (nobody hands over an array, or something of the library's, by a type that tells nothing of one)
export interface Point { x: number; y: number }
export interface User { name: string; age: number }
export const total = (v: Point | number[]): number => (Array.isArray(v) ? v.length : v.x);
export const first = (v: Point | string[]): string => (v instanceof Array ? v[0] ?? "" : String(v.y));
export const each = (v: Record<string, number> | string[]): string[] => (Array.isArray(v) ? v : Object.keys(v));
export const width = (v: { length: number; width: number } | string[]): number => (Array.isArray(v) ? v.length : v.width);
// (the names say less than what stands there: a text is no method)
export const sorted = (v: { sort: string; filter?: string } | string[]): string => (Array.isArray(v) ? v.join("") : v.sort);
export const said = (e: User | Error): string => (e instanceof Error ? e.message : "");
export const size = (v: { get: string } | Map<string, number>): number => (v instanceof Map ? v.size : v.get.length);
export const both = (v: { a: number } & { b: string }): string => (v instanceof Map ? v as any : v.b);
export class Mine { constructor(readonly own: string) { } }
export const kept = (v: Mine | Map<string, string>): string => (v instanceof Map ? v.get("a") ?? "" : v.own);
declare class Theirs { private kind: string; own: string }
export const theirs = (v: Theirs | Map<string, string>): string => (v instanceof Map ? v.get("a") ?? "" : "");
// (and of `unknown` too: a `Point` of theirs is no list)
export const many = (v: unknown): number => (Array.isArray(v) ? v.length : 0);
export const same = (p: Point): Point => p;
export const when = (v: Date | Set<string>): string => (v instanceof Map ? v as any : "");

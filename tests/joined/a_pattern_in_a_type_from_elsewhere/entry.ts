// as a library
// A type of another file tells of a pattern, which the program itself never names. It is the library's own, with all that such a one has, and calls nobody.
import type { Rule } from "./types.ts";
let last: { a: string | number } | undefined;
export function put(x: { a: string | number }): void { if (last) last.a = 1; last = x; }
export function tested(x: { a: string | number }, r: Rule): string { return typeof x.a === "string" && r.at.test(r.by) ? x.a : r.at.flags; }
export function first(rules: readonly Rule[], s: string): number { for (const r of rules) { const at = s.search(r.at); if (at >= 0) return at; } return -1; }
export function without(r: Rule, s: string): string { return s.replace(r.at, r.by); }

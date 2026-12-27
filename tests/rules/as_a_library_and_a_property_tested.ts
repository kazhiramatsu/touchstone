// open: 15:71, 15:72, 16:77, 18:79, 19:86, 20:92, 21:91, 21:103, 22:80, 23:76
// as a library
// What whoever calls the module hands over does not change by being read: what a test has found of a property is still so, until
// somebody stores there, or something of theirs is called.
export type L = { next: L | null; v: number };
export function a(c: L): number { return c.next ? a(c.next) : c.v; }
export function b(c: L): number { if (!c.next) return c.v; return b(c.next); }
export function d(c: { readonly s?: string }): number { return c.s !== undefined ? c.s.length : 0; }
export function e(c: { of: L }): number { if (c.of.next) return c.of.next.v; return 0; }
export function f(c: L): number { let n = 0; for (let x: L = c; x.next; x = x.next) n += x.v; return n; }
export function g(c: readonly L[]): number { let n = 0; for (const x of c) if (x.next) n += x.next.v; return n; }
export function h(c: { k: "a"; s: string } | { k: "b"; n: number }): number { switch (c.k) { case "a": return c.s.length; case "b": return c.n; } }
export class K { private at?: L; constructor(l: L) { this.at = l; } m(): number { return this.at && this.at.next ? this.at.next.v : 0; } }
// (stored to, by this name or another)
export function i(c: L): number { if (c.next) { c.next = null; return (c.next as unknown as L).v; } return 0; }
export function j(c: L, d: L): number { if (c.next) { d.next = null; return c.next.v; } return 0; }
// (something of theirs runs)
export function k(c: L & { m(): void }): number { if (c.next) { c.m(); return c.next.v; } return 0; }
export function l(c: L, q: { m(x: L): void }): number { if (c.next) { q.m(c); return c.next.v; } return 0; }
export function o(c: L & { set put(x: number) }): number { if (c.next) { c.put = 1; return c.next.v; } return 0; }
export function p(c: L & { t(s: TemplateStringsArray): void }): number { if (c.next) { c.t`x`; return c.next.v; } return 0; }
export async function m(c: L): Promise<number> { if (c.next) { await 0; return c.next.v; } return 0; }
export function* n(c: L): Generator<number> { if (c.next) { yield 1; yield c.next.v; } }
const one: L = { next: { next: null, v: 1 }, v: 2 };
console.log(a(one), b(one), d({ s: "s" }), e({ of: one }), f(one), g([one]), h({ k: "a", s: "s" }), new K(one).m(), k({ ...one, m() {} }), l(one, { m() {} }), o({ ...one, put: 0 }), p({ ...one, t() {} }));

// open: 10:100
// in part: 5:7, 5:15
// as a library
// A function that makes empty objects, faster than `Object.create(null)` does: nobody ever sees the object that it came with, and what it makes is no instance of a class.
const Empty = (() => { const F = function () {}; F.prototype = Object.create(null); return F; })() as unknown as { new (): any };
export function match(names: string[], decode: (v: string) => string): { params: Record<string, string | string[]> } { const params = new Empty(); for (const n of names) params[n] = decode(n); return { params }; }
export class Fault extends TypeError { constructor(m: string, public readonly path: string | undefined) { let t = m; if (path) t += path; super(t); } }
// (and so what stands in an object that is written out is what it was before)
export type Data = Partial<Record<string, string | string[]>>;
export function given(name: string): (data?: Data) => string { return (data: Data = {}) => { const value = data[name]; return typeof value === "string" ? value : Array.isArray(value) ? value.join("/") : ""; }; }
export function said(e: unknown): string { return e instanceof Fault ? e.message + (e.path ?? "") : ""; }

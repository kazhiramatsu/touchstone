// open: 17:1, 17:1, 19:1, 19:1, 19:92
// as a library
// An address that a caller hands over is one of the library's: what it gives and what may be put into it is known.
export function host(u: URL): string { return u.host; }
export function asked(u: URL, k: string): string | null { return u.searchParams.get(k); }
export function all(p: URLSearchParams): Record<string, string> { const o: Record<string, string> = {}; for (const [k, v] of p) o[k] = v; for (const k of p.keys()) o[k] = "a"; return o; }
export function pairs(p: URLSearchParams): string { return [...p].map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&"); }
export function to(u: string | URL): URL { return typeof u === "string" ? new URL(u) : u; }
export function set(u: string | URL): string { const x = u instanceof URL ? u : new URL(u); x.searchParams.set("a", "b"); x.hash = ""; return x.href; }
export const make = (base: string) => (at: string, q: Record<string, string> = {}): URL => { const u = new URL(at, base); for (const [k, v] of Object.entries(q)) u.searchParams.append(k, v); return u; };
export class Client { readonly base: URL; constructor(base: string | URL) { this.base = new URL(base); } url(p: string): string { return new URL(p, this.base).toString(); } }
export function each(p: URLSearchParams, f: (k: string, v: string) => void): void { p.forEach((v, k) => f(k, v)); }
export function is(x: unknown): string { return x instanceof URL ? x.host : x instanceof URLSearchParams ? x.toString() : ""; }
export function put(o: { u: URL }): void { o.u = new URL("a:b"); }
export function got(o: { u: URL }): string { return o.u.href; }
// (what is not there is null)
export function none(u: URL): string { return u.searchParams.get("a") as any; }
// (they change it too)
export function same(u: URL, f: () => void): "#a" | "" { if (u.hash === "#a") { f(); const h: "#a" = u.hash as any; return h; } return ""; }

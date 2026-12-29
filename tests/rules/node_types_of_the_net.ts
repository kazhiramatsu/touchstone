/// <reference types="node" />
// as a library
// A response, headers and a form are the library's by the types of Node too, which take them from another package.
export async function textOf(r: Response): Promise<string> { const kind: string | null = r.headers.get("content-type"); return kind ?? await r.text(); }
export function named(h: Headers, f: FormData): string { h.set("a", "b"); const x = f.get("a"), y: string = typeof x === "string" ? x : "none"; return y + h.get("a"); }
export async function both(): Promise<number> { const r = new Response("a", { headers: { a: "b" } }), copy: Response = r.clone(); return copy.status + (await copy.text()).length; }
export const isResponse = (x: unknown): x is Response => x instanceof Response;
export function status(x: unknown): number { return isResponse(x) ? x.status : 0; }
export function pairs(h: Headers): string[] { const all: string[] = [], its = h.entries(); for (const [k, v] of its) { const pair: string = `${k}: ${v}`; all.push(pair); } for (const k of h.keys()) all.push(k); return all; }
export function made(): Response { const r = new Response("a"); return r; }
export function fields(f: FormData): number { let n = 0; for (const [k, v] of f) { const name: string = k, size: number = typeof v === "string" ? v.length : v.size; n += name.length + size; } return n; }

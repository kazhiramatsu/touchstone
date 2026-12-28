// as a library
// What a caller hands over is one of several kinds as well, and so is what a function of theirs gives. What is made here in place of memory of theirs is theirs too.
export type Act = { kind: "a"; payload: number } | { kind: "b"; payload: string } | { kind: "c"; payload: { n: number } };
export function f({ kind, payload }: Act): string { switch (kind) { case "a": return payload.toFixed(1); case "b": return payload.trim(); default: return payload.n.toFixed(); } }
export function g(get: () => Act): string { const { kind, payload } = get(); return kind === "c" ? payload.n.toFixed() : String(payload); }
export type Memory = { ok: true; bytes: Uint8Array } | { ok: false; bytes: string };
export function size({ ok, bytes }: Memory): number { return ok ? bytes.byteLength : bytes.length; }
export function memory(m: Memory): Uint8Array { const { ok, bytes } = m; return ok ? bytes : new Uint8Array(1); }
export function pair([k, x]: ["n", number] | ["s", string]): number { return k === "n" ? x : x.length; }

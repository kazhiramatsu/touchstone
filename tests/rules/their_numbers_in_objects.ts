// open: 17:1, 17:1
// as a library
// An array of numbers, or memory, in an object of a caller's or given by a function of theirs is what the library makes of that name.
export interface Ctx { data: Uint8Array; memory: ArrayBuffer; bytes: () => Uint8Array; some?: Uint8Array | string }
export function each(c: Ctx): number { let n = 0; for (let i = 0; i < c.data.length; i++) n += c.data[i]!; for (const b of c.data) n += b; return n + c.data.subarray(1).length; }
export function memory(c: Ctx): number { const b = new Uint8Array(c.memory); return b.length + b.byteLength + c.memory.byteLength; }
export function given(c: Ctx): number { let n = 0; for (const x of c.bytes()) n += x; return n; }
export function some(c: Ctx): number { if (typeof c.some === "string") return c.some.length; if (c.some) return c.some.length; return 0; }
export function taken({ data, kind }: { data: Uint8Array; kind: string }): number { let n = 0; for (const b of data) n += b; return n + kind.length; }
export function joined(xs: Uint8Array[]): Uint8Array { let n = 0; for (const x of xs) n += x.length; const all = new Uint8Array(n); let at = 0; for (const x of xs) { all.set(x, at); at += x.length; } return all; }
export async function loaded(load: (k: string) => Promise<Uint8Array>): Promise<number> { const b = await load("a"); return b.length + (b[0] ?? 0); }
export async function again(load: (k: string) => Promise<Uint8Array>): Promise<Uint8Array> { return load("a"); }
export class Random { private data = new Uint32Array(0); private at = 0; constructor(private readonly more: () => Uint32Array) { } next(): number { return this.data[this.at++] ?? this.more()[0] ?? -1; } }
export function listed(o: { items: Uint8Array[]; soon: Promise<string>[]; some?: { data: Uint8Array } }): number[] { return [...o.items.map((x) => x.length), o.some?.data.length ?? 0]; }
export async function soon(o: { soon: Promise<string>[] }): Promise<string[]> { return Promise.all(o.soon.map(async (p) => (await p) + "a")); }
export async function streamed(o: AsyncIterable<Uint8Array>): Promise<number> { let n = 0; for await (const b of o) n += b.length; return n; }
export function none(c: Ctx): number { return c.data[0]!; }

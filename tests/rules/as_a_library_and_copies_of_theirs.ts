// as a library
// What a caller hands over has itself what its type tells of, and may have more, of which nobody knows anything. A copy has the same:
// what the type says under the names that it tells of, one by one or by saying it of all.
export interface Cell { x: bigint; y: bigint; note?: string }
export interface Named extends Cell { name: string }
export type Both = { a: string } & { b: { c: number } };
export type Counts = Record<string, number>;

export function copied(c: Cell): Cell { return { ...c }; }
export function changed(c: Cell): Cell { return { ...c, x: 1n }; }
// (what the copy gets under a name later, whatever was there before)
export function told(c: Cell): Cell & { kind: "told" } { return { ...c, kind: "told" }; }
export function shown(c: Cell): { x: bigint; y: bigint; show(): string } { return { ...c, show() { return String(this.x + this.y); } }; }
export function asked(c: Cell): bigint { const d = { ...c }; return d.x * d.y; }
export function noted(c: Cell): number { const { note = "", ...rest } = c; const d: { x: bigint; y: bigint } = rest; return note.length + Number(d.x); }
export function left(c: Named): Cell { const { name, ...rest } = c; return name === "" ? { x: 0n, y: 0n } : rest; }
export function both(b: Both): number { const d = { ...b }; return d.a.length + d.b.c; }
export function perhaps(c?: Cell): { x?: bigint } { return { ...c }; }
export function counted(c: Counts, k: string): Counts { return { ...c, [k]: (c[k] ?? 0) + 1 }; }
export function summed(c: Counts): number { let n = 0; for (const v of Object.values({ ...c, one: 1 })) n += v; return n; }
export function again(c: Cell): Cell { const d = { ...c, y: 2n }; return { ...d }; }
export function deep(s: { cell: Cell; on: boolean }): { cell: Cell; on: boolean } { return { ...s, cell: { ...s.cell, y: s.cell.x } }; }
export function given(c: Cell): Cell { return Object.assign({}, c); }
export function filled(c: Cell): Cell { return Object.assign({ x: 5n }, c, { y: 1n }); }
export class Kept { constructor(private cell: Cell) {} with(x: bigint): Kept { return new Kept({ ...this.cell, x }); } get x(): bigint { return this.cell.x; } }

copied({ x: 1n, y: 2n }); changed({ x: 1n, y: 2n, note: "n" }); told({ x: 1n, y: 2n }); shown({ x: 1n, y: 2n }).show(); asked({ x: 1n, y: 2n });
noted({ x: 1n, y: 2n, note: "n" }); left({ x: 1n, y: 2n, name: "n" }); both({ a: "a", b: { c: 1 } }); perhaps(); perhaps({ x: 1n, y: 2n });
counted({ a: 1 }, "a"); summed({ a: 1 }); again({ x: 1n, y: 2n }); deep({ cell: { x: 1n, y: 2n }, on: true });
given({ x: 1n, y: 2n }); filled({ x: 1n, y: 2n }); new Kept({ x: 1n, y: 2n }).with(3n).x;

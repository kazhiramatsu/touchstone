// open: 11:1, 11:1, 11:73, 11:137, 13:60, 13:123, 13:153
// as a library
// What a caller's thing has besides what its type tells of goes under any name but those, so the fields that the types tell of keep theirs.
export class K { a = 1; b = "b"; constructor(d: Partial<K> = {}) { Object.assign(this, { a: d.a ?? 2, b: d.b ?? "c" }); } get(): number { return this.a; } text(): string { return this.b; } }
export class J { a = 1; b = "b"; constructor(d: { a: number; b: string }) { Object.assign(this, d); } }
interface Cell { x: bigint; y: bigint }
export function copy(dst: Cell, src: Cell): Cell { return Object.assign(dst, src); }
export function both(dst: Cell, src: Cell): bigint { Object.assign(dst, src); return dst.x + dst.y; }
// (of a type that tells of fewer names the others get what may be there, where a caller chooses what stands for a type parameter)
interface One { x: bigint }
export function fewer<T extends One>(dst: Cell, src: T): bigint { const c: Cell = { x: dst.x, y: dst.y }; Object.assign(c, src); return c.y; }
export function known(dst: Cell): bigint { const one: One = { x: 1n }; Object.assign(dst, one); return dst.y; }
export function maybe(dst: Cell, src: One): number { const c: Cell = { x: dst.x, y: dst.y }; Object.assign(c, src); const d: { y?: bigint } = c; return d.y === undefined ? 0 : 1; }

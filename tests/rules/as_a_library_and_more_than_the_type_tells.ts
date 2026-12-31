// open: 8:1, 8:1, 9:1, 9:1, 10:1, 10:1, 10:81, 11:1, 11:1, 11:47, 11:66, 11:71, 11:85, 12:1, 12:1, 12:59, 12:105, 13:1, 13:1, 13:51, 13:99, 14:1, 14:1, 16:1, 16:1, 16:84, 16:116, 17:1, 17:1, 17:69, 18:1, 18:1, 18:47, 18:68, 18:76, 18:112, 19:1, 19:1, 22:1, 22:1, 22:68, 22:95, 26:1, 26:1, 26:18, 26:42
// in part: 19:61, 19:118
// as a library
// A caller may hand over more than the type tells of where a type parameter stands for it, and a copy has that too: under a name that another type tells of, under one that
// was given to the copy before, and among all that it has. What is taken out of the copy is not in it.
export interface Cell { x: bigint }
export interface More { x: bigint; more?: bigint }
export function told<T extends Cell>(c: T): More { return { ...c }; }
export function before(c: Cell): { x: bigint; y: bigint } { return { y: 1n, ...c }; }
export function given(c: Cell): { x: bigint; y: bigint } { return Object.assign({ y: 1n }, c); }
export function values(c: Cell): bigint { let n = 0n; for (const v of Object.values({ ...c })) n = v; return n; }
export function keyed(c: Cell, k: string): bigint { const d: { [k: string]: bigint } = { ...c }; return d[k] ?? 0n; }
export function numbered(c: Cell): bigint { const d: { x: bigint; 0?: bigint } = { ...c }; return d[0] ?? 0n; }
export function left(c: { x: bigint; y: bigint }): { y: bigint; more?: bigint } { const { x, ...rest } = c; return rest; }
export function gone(c: { x: bigint; y: bigint }): { y: bigint; x?: string } { const { x, ...rest } = c; return rest; }
export function twice(c: Cell, d: { y: bigint }): { x: bigint; y: bigint } { const e = { ...c, ...d }; return { ...e }; }
export function some(c: More): { x: bigint; more: bigint } { return { more: 1n, ...c } as { x: bigint; more: bigint }; }
export function late(c: Cell): bigint { const d: More = { x: 1n }, first = d.more; Object.assign(d, c); return d.more ?? first ?? 0n; }
export function counted(c: Cell, i: number): bigint { const d: { x: bigint; [i: number]: bigint } = { ...c }; return d[i] ?? 0n; }
// (what the program makes itself may well inherit what its type says)
class Below { get x(): bigint { return 1n; } }
export function inherited(): bigint { const c: Cell = new Below(), d: Cell = { ...c }; return d.x; }
inherited();

const much = { x: 1n, y: "s", more: "s", 0: "s" };
told(much).more; before(much as Cell).y; given(much as Cell).y; keyed(much as Cell, "more"); numbered(much as Cell);
// nobody calls: 21:19

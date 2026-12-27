// open: 16:1, 16:1, 17:89, 17:101
// in part: 12:121, 12:168
// as a library
// What stands under a name that several types of an intersection have is of all that they say of it.
export type A = { kind: string; n: number }; export type B = { kind: "c"; m?: bigint };
export type Stamp = { at: bigint; kind: string }; export type Charge = { kind: "charge"; cents: bigint }; export type Memo = { kind: "memo"; text: string };
export function one(x: A & B): "c" { return x.kind; }
export function two(x: Stamp & (Charge | Memo)): bigint { return x.kind === "charge" ? x.cents : BigInt(x.text.length); }
export function deep(x: { p: { a: string | number } } & { p: { a: number | boolean; b: bigint } }): number { const a: number = x.p.a; const b: bigint = x.p.b; return a + Number(b); }
export function perhaps(x: { p?: string } & { p: string }): number { return x.p.length; }
export type Chain = { next?: Chain; v: string | number } & { v: number; next?: Chain }; export function last(c: Chain): number { const n = c.next; return n ? last(n) : c.v; }
export type Box<T> = { of: T; more?: Box<T[]> }; export type Lid<T> = { of: T; more?: Lid<T[]> }; export function under(x: Box<number> & Lid<number>): number { return x.of; }
export function named(x: { [k: string]: unknown } & { a: string }): string { return x.a; }
// (a name of one of them alone, and what is not of the type)
export function apart(x: { a: string } & { b: number }): string { return x.a + x.b; }
export function wrong(x: A & B): "d" { return x.kind as any; }
export function both(x: { a: 1 | 2; b?: string } & { a: 2 | 3; b?: string }): 2 { const b: string = x.b as string; return b ? x.a : 2; }
for (const x of [one({ kind: "c", n: 1 }), two({ at: 1n, kind: "charge", cents: 2n }), deep({ p: { a: 1, b: 2n } }), perhaps({ p: "a" }), last({ v: 1, next: { v: 2 } }), under({ of: 1 }), named({ a: "a" }), apart({ a: "a", b: 1 }), wrong({ kind: "c", n: 2 }), both({ a: 2 })]) console.log(x);

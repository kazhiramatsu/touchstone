// as a library
// One type is taken for another where something of it is, and what is in it for what is in the other: in a list, under a name, as what a function takes or gives.
interface L { l: string } interface L2 { l: string; m?: number }
export const listed = (xs: L[]): readonly L2[] => xs;
interface N { n: string } interface N2 { n: string; o?: number }
export const named = (x: { of: N }): { of: N2 } => x;
interface D { d: string } interface D2 { d: string; e?: number }
export const all = (x: Record<string, D>): { [name: string]: D2 } => x;
interface P { p: string } interface P2 { p: string; q?: number }
export const taking = (f: (g: (x: P) => void) => void): number => { let n = 0; f((x: P2) => { n = x.q ?? 0; }); return n; };
interface R { r: string } interface R2 { r: string; s?: number }
export const giving = (f: () => R): (() => R2) => f;
interface U { u: string } interface U2 { u: string; v?: number }
export const either = (x: U | { w: bigint }): U2 | { w: bigint } => x;
interface I { i: string } interface K { k: bigint } interface K2 { k: bigint; l?: number }
export const apart = (x: I | K): K2 | undefined => ("i" in x ? undefined : x);
interface M { m: string } interface M2 { m: string; n?: number } interface With { by(x: M): number }
export const way: With = { by(x: M2): number { return x.n ?? 0; } };
interface C { c: string } interface C2 { c: string; d?: number } export abstract class Asks { ask(x: C): number { return this.of(x); } abstract of(x: C): number; }
export class Says extends Asks { of(x: C2): number { return x.d ?? 0; } }
interface S { s: string } interface T { t?: string }
export const joined = (x: T, y: S): string | undefined => { const r = { ...x, ...y }; return r.t; };

// open: 5:39, 8:14, 8:23, 8:99, 9:14, 9:25, 9:113, 10:14, 10:20, 10:116, 11:14, 11:22, 11:100, 12:14, 12:21, 12:116, 13:14, 13:22, 13:105, 14:62, 14:95, 15:14, 15:26, 15:96, 16:14, 16:29, 16:164, 17:14, 17:23, 17:109
// as a library
// A copy of what a caller hands over has what the type says, but not what an instance finds in its class.
export class C { a = 1; m(): void { } get g(): number { return 1; } }
class M extends Map<string, number> { a = 1; }
export class E2 extends Error { constructor(public override message: string) { super(message); } }
export interface I { a: number; m(): void }
export const method = (c: C): string => { const x: any = { ...c }; if (x.m === undefined) { const n: string = x; return n; } return "a"; };
export const accessor = (c: C): string => { const x: any = Object.assign({}, c); if (x.g === undefined) { const n: string = x; return n; } return "a"; };
export const map = (c: Map<string, number>): string => { const x: any = { ...c }; if (x.get === undefined) { const n: string = x; return n; } return "a"; };
export const below = (c: M): string => { const x: any = { ...c }; if (x.get === undefined) { const n: string = x; return n; } return "a"; };
export const each = (c: Generator<number>): string => { const x: any = { ...c }; if (x.next === undefined) { const n: string = x; return n; } return "a"; };
export const error = (c: E2): string => { const x: any = { ...c }; if (x.message === undefined) { const n: string = x; return n; } return "a"; };
const copy = (o: { m(): void }): any => ({ ...o }), other = (o: { zzz: number }): {} => ({ ...o });
export const byAnother = (c: C): string => { const x = copy(c); if (x.m === undefined) { const n: string = x; return n; } return "a"; };
export const byAnotherMap = (c: Map<string, number>): string => { const x: any = ((o: { get(k: string): any }) => ({ ...o }))(c); if (x.get === undefined) { const n: string = x; return n; } return "a"; };
export const untold = (c: { b: string }): string => { const x = other(c as any); if (!("zzz" in x)) { const n: string = x as any; return n; } return "a"; };
export const field = (c: C): { a: number } => ({ ...c }), itself = (c: I): I => ({ ...c, a: 2 }), text = (c: { a: number; message: string }): { a: number; message: string } => ({ ...c, a: 2 });
// nobody calls: 5:1

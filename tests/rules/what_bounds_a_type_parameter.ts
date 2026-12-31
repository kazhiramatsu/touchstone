// open: 5:62, 5:97, 5:135, 9:14, 9:23, 11:14, 11:22, 13:14, 13:21, 13:34
// as a library
// What a caller chooses for a type parameter may name more than what bounds it: nothing is promised of that, and it is not under the same name everywhere.
interface A { a: string } interface C { c: string } interface D { c: string; d?: Date }
export const behind = <T extends A>(x: T): string => { const y = { b: 1n, ...x }; return typeof y.b === "bigint" ? "" : String(typeof y.b); };
export const after = <T extends A>(x: T): bigint => ({ ...x, b: 1n }).b;
export const same = (x: C): D => x;
interface H { h: string } interface I { h: string; i?: Date }
export const inside = <T extends { all: H[] }>(x: T): { all: I[] } => x;
// (nor of a type that says nothing, or where a cast says what TypeScript does not)
export const vague = (x: {}): { e?: symbol } => x;
interface F { f: string } interface G { f: "f"; g?: boolean }
export const cast = (x: F): G => x as G;

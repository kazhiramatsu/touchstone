// open: 5:1, 5:1, 5:1, 5:1, 5:22, 5:103, 6:1, 6:1, 6:15, 8:13, 8:45, 9:16, 9:23, 11:14, 11:20, 12:1, 12:1, 13:22, 14:1, 14:68, 17:47, 17:61, 17:95, 23:20
// as a library
// what has a name under which the module exports it: whoever imports it calls it, however it got there
class A { a = 1; }
export namespace N { export function f(x: any): A { return x; } export namespace M { export const g = (x: any): A => x; } }
namespace O { export function f(x: any): A { return x; } }
export { O as P };
const o = { f(x: any): A { return x; }, g: [(x: any): A => x] as const };
export const { f, g: [h] } = o;
export interface I { a: number }
export const I = { f(x: any): A { return x; } };
export enum E { a = 1 }
export namespace E { export function g(x: any): A { return x; } }
export function over(x: A): A; export function over(x: string): A; export function over(x: any): A { return x; }
// (what a namespace holds in a variable they may put something else into, and not into a constant of it)
export namespace V { export let v: A | string = new A(); export const c: A | string = new A(); }
export function kept(): void { const v: any = V.v, c: any = V.c; if (v !== undefined) { const p: A = v; } if (c !== undefined) { const q: A = c; } }
// (and nothing of what is a type alone, or only in this module)
export type T = A;
export namespace Types { export interface J { a: A } }
export declare const nowhere: A;
export enum Plain { a = 1, b = "b" }
namespace Hidden { export function f(x: any): A { return x; } }
// nobody calls: 23:36

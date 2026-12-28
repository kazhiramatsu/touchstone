// open: 12:112, 14:1, 14:1, 14:72, 14:86, 18:61, 20:48, 20:57, 20:88
// in part: 17:14, 18:21, 18:61
// as a library
// What is read by a number or by any name: a function of a caller's keeps to its type for each call there too, and one of the library's own
// things, which every object leads to, is nothing that callers get out of it.
export class A { kind = "a"; } class A1 extends A { two = 2; }
export type Same = <T>(x: T, f: (y: T) => number) => T;
export function call(by: [string, ...Same[]]): number { return by[1]!<number>(1, (z) => { const n: number = z; return n; }); }
export class C { #f = { k: 1 }; set g(x: number) { this.#f = this.#f; this.#f.k = x; } get g(): number { return this.#f.k; } }
export class D {
  s: { [k: string]: Same } = { s: (x, f) => { f(x); return x; } }; ask(): number { return this.s["s"]!<number>(1, (z) => z); }
  h: Same = (x) => x; hold(h: Same): number { this.h = h; return this.h(1, (z) => { const n: number = z; const t: string = z as any; void t; return n; }); }
}
export function ask(y: unknown): number { if (y instanceof A1) { const two: number = y.two as any; return two; } return 1; }
export function given(m: Map<string, A>): void { const a = m.get("s"); if (a) m.set("s", a); }
// (`Function.prototype` is a function too, and does nothing)
export const under: { [k: number]: () => void } = { 1: Function.prototype as any };
export function put(o: { [k: number]: () => void }): void { o[1] = Function.prototype as any; }
// (a getter is found under any name as well, and what it gives)
class G { [k: string]: A | string | undefined; t = "x"; get g(): A { return JSON.parse(this.t as string); } }
export const g: { [k: string]: A | string | undefined } = new G();

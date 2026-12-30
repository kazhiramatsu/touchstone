// open: 8:22, 8:22, 9:60, 9:116, 9:171, 10:63, 11:46, 11:60, 12:87, 13:117, 14:94, 15:62, 17:112, 18:102, 19:101, 21:19, 21:47, 21:74, 21:106, 21:114, 21:146, 21:174, 21:174, 21:199, 21:212, 22:71
// in part: 9:19, 9:33, 9:88, 9:144, 16:7, 17:69, 17:83, 18:19, 18:71, 21:114, 22:57
// as a library
// What the program puts into a thing of a caller's under a name that a type of the library's says of, in one that is of several types at once, under
// any text and under a symbol of its own: they get at that too.
export interface L extends Array<(x: number) => void> { own: (x: number) => void }
export interface M extends PromiseLike<number> { own: number }
export interface Q { toString(): string; valueOf(): object }
export function a(l: L): void { l[0] = (x: any) => { const a1: string = x; void a1; }; l.own = (x: any) => { const a2: string = x; void a2; }; l.push((x: any) => { const a3: string = x; void a3; }); }
export function b(m: M): void { m.then = ((f: any) => { const b1: string = f; void b1; return m; }) as any; }
export function c(q: Q): void { q.toString = () => { const c1: string = 1 as any; return c1; }; }
export function d(...xs: ((x: number) => void)[]): void { xs[0] = (x: any) => { const d1: string = x; void d1; }; }
export function e(o: { on: (x: number) => void } & { off: (x: number) => void }): void { o.on = (x: any) => { const e1: string = x; void e1; }; }
export function f(m: { [k: string]: (x: number) => void }): void { m.a = (x: any) => { const f1: string = x; void f1; }; }
export function g(d: Date): void { d.getTime = () => { const g1: string = 1 as any; void g1; return 1; }; }
const key: unique symbol = Symbol();
export interface S { [key]: (x: number) => void } export function h(s: S): void { s[key] = (x: any) => { const h1: string = x; void h1; }; }
export function i(e: Error & { cause2: (x: number) => void }): void { e.cause2 = (x: any) => { const i1: string = x; void i1; }; }
export function j(t: readonly [((x: number) => void)?]): void { (t as any)[0] = (x: any) => { const j1: string = x; void j1; }; }
export type Endless<T> = { of: T; next?: Endless<T[]>; on?: (x: T) => void };
export function k(e: Endless<number>): void { e.on = (x: any) => { const k1: string = x; void k1; }; if (e.next) e.next.on = (x: any) => { const k2: string = x; void k2; }; e.of = "a" as any; const k3: number = e.of; void k3; }
export function l(i: Iterator<number>): void { i.next = () => { const l1: string = 1 as any; void l1; return { done: true, value: 1 }; }; }
// nobody calls: 12:67

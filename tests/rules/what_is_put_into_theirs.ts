// open: 8:78, 9:3, 9:35, 9:101, 10:3, 10:34, 10:58, 10:91, 12:103, 14:35, 14:94, 15:50, 16:89, 18:1, 19:3, 19:10, 19:18, 19:18, 19:33, 20:21, 20:39, 20:58, 21:3, 21:29, 24:34, 24:93
// as a library
// What the program puts into an object of a caller's they get at by its type: they call it, whichever way the object came. And it has to be what
// the type asks for, also in an instance of a class that they have made, and under a private name.
export interface Box { on: (x: string) => void; r?: unknown; in?: Box }
export interface Gives { (x: string): Box; (x: number): Box }
export function plain(b: Box, bs: Box[], t: [Box, ...Box[]], m: { [k: string]: Box }): void {
  b.on = (x) => { const y: string = x; void y; }; b.on = (x: any) => { const y: number = x; void y; };
  bs[0]!.on = (x: any) => { const y: bigint = x; void y; }; if (b.in) b.in.on = (x: any) => { const y: boolean = x; void y; };
  t[1]!.on = (x: any) => { const y: null = x; void y; }; m["a"]!.on = (x: any) => { const y: undefined = x; void y; };
}
export function calls(b: { run(x: string): void }): void { b.run = function (this: any): void { const z: undefined = this; void z; }; }
export function given(f: Gives, g: { get(): Box }, xs: Iterable<Box>): void {
  f("a").on = (x: any) => { const y: number = x; void y; }; g.get().on = (x: any) => { const y: number = x; void y; };
  for (const x of xs) x.on = (x: any) => { const y: number = x; void y; };
  const r = xs[Symbol.iterator]().next(); if (!r.done) r.value.on = (x: any) => { const y: number = x; void y; };
}
export class C {
  n = 1; #p = 1; private q = 1; r = 1; s = 1;
  put(c: C): void { c.n = "a" as any; c.#p = "b" as any; c.q = "c" as any; (c as any).r = "d"; c.s = 2; }
  get(c: C): number { const p: string = c.#p as any; void p; return this.#p + this.q; }
}
export function deep(o: { readonly a: { readonly b: { on: (x: string) => void } } }, f: { readonly g: () => { readonly h: { on(x: string): void } } }): void {
  o.a.b.on = (x: any) => { const y: number = x; void y; }; f.g().h.on = (x: any) => { const y: number = x; void y; };
}

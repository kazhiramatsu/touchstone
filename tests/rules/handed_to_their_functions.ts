// open: 4:29, 5:33, 6:40, 7:29, 9:40, 10:34, 10:34, 11:28, 11:39, 12:39, 14:28, 18:28, 19:29, 19:91
// as a library
// What a function of the callers' is handed has to be what its type says, by whatever type the program calls it, and whoever does.
export function plainly(f: (x: number) => number): number { return (f as any)("b"); }
export function asMethod(o: { f(x: number): number }): number { return (o as any).f("b"); }
export function byAnotherType(o: { f: (x: number) => number }): number { return (o.f as (x: unknown) => number)("b"); }
export function applied(f: (x: number) => number): number { return Reflect.apply(f, undefined, ["b"]); }
// (nothing is undefined)
export function nothing(f: (x: number, y: string) => void): void { (f as any)(1); }
export function byTheLibrary(f: (x: number) => void): void { setTimeout(f, 1); }
export function spread(f: (x: number, y: string) => void, xs: (string | number)[]): void { (f as any)(...xs); }
export function behind(f: (x: number, ...y: string[]) => void): void { (f as any)(1, "a", 2); }
// (and it is no `this` either)
export function alone(o: { f(this: { n: number }): void }): void { const f = o.f as any; f(); }
// (one of several signatures)
export function several(f: { (x: number): void; (x: string): void }): void { (f as any)(true); }
// (and what it holds has to be so too)
export function within(f: (x: { a: number }) => void): void { (f as any)({ a: "b" }); }
export function changed(f: (x: { a: number }) => void): void { const o: any = { a: 1 }; f(o); o.a = "b"; }

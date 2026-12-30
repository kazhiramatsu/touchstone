// open: 4:1, 4:1, 6:26, 7:20, 8:74, 9:1, 9:31, 9:69, 10:1, 10:1, 10:83, 10:92, 11:1, 11:1, 12:1, 12:1, 13:1, 13:24
// as a library
// `unknown` says that a function takes anything, and `never` that it is given nothing: these are asked for. So is what stands beside a type parameter.
export function any(f: (n: number) => void): (x: unknown) => void { return f as any; }
export function some(f: (x: any) => void): void { f(1); }
export function none(f: (x: never) => void): void { (f as any)(1); }
function beside<T>(f: (x: T, n: number) => void, x: T): void { void f; void x; }
export function second(f: (x: string, n: string) => void): void { beside(f as any, "a"); }
function given<T>(f: () => T, g: (x: T) => number): number { return g(f()); }
export function gives(f: () => string, g: (x: string) => string): number { return given(f, g as any); }
export function every(f: (x: string) => void): <U>(x: U) => void { return f as any; }
export function handed<T>(x: T): string { return x as any; }
export class Kept<T> { keep(x: T): string { return x as any; } }

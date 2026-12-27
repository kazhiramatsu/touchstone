// open: 4:5, 8:89, 8:101
// as a library
// Node shows what is in a map that a caller has made, and asks that how it is shown.
let seen: string | number = "a";
export class A { get href(): string { seen = 1; return "a"; } }
class B { get href(): string { seen = 1n as any; return "a"; } }
export function make(): unknown { return new B(); }
export function f(x: unknown): void { if (x instanceof B) return; console.log(x); const y: string = seen as string; void y; }
new Map();

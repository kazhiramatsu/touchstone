// open: 4:21, 6:1, 6:1, 6:137
// as a library
// The same after `instanceof`, of what is in the thing too.
export class Part { a: string = "a"; }
export class Whole { p = new Part(); }
export function within(x: { p: { a: string | number } }): number { const y = x; if (!(x instanceof Whole)) return 0; y.p.a = 42; return x.p.a.length; }

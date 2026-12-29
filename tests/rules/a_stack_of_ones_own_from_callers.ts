// open: 7:81
// as a library
// So may an instance of the module's own class that a caller has made.
export class A { a = 1; }
export class H { p: A | undefined = new A(); }
export class S { constructor(readonly h: H) { } get stack(): string { this.h.p = undefined; return "s"; } }
export function f(s: S, h: H): A | string { if (h.p) { const t = s.stack; const x: A = h.p; return x ?? t; } return ""; }

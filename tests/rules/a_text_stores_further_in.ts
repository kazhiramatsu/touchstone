// open: 4:1, 4:113, 8:1, 8:112, 10:1, 10:103, 13:1, 13:103, 16:51, 18:50
// A function that the called one calls stores there, a method that has several, an accessor, and what is called as the module is evaluated.
const inner = (d: any, k: string): void => { d[k] = "s"; }, outer = (d: any, k: string): void => { inner(d, k); };
function further(o: any, d: any, k: string): number { if (typeof o.a !== "number") return 0; outer(d, k); const x: number = o.a; return x; }
const p: any = { a: 1 }; console.log(further(p, p, ["a"].join("")));
class Putting { constructor(readonly d: any, readonly k: string) { } get put(): number { this.d[this.k] = "s"; return 1; } store(): void { this.d[this.k] = "s"; } }
class Not extends Putting { store(): void { /* nothing */ } }
function asked(o: any, by: Putting): number { if (typeof o.a !== "number") return 0; const one = by.put; const x: number = o.a; return x + one; }
const q: any = { a: 1 }; console.log(asked(q, new Putting(q, ["a"].join(""))));
function told(o: any, by: Putting): number { if (typeof o.a !== "number") return 0; by.store(); const x: number = o.a; return x; }
const r: any = { a: 1 }; console.log(told(r, new Not(r, "a")), told(r, new Putting(r, ["a"].join(""))));
const by2 = (by: Putting): void => { by.store(); };
function through(o: any, by: Putting): number { if (typeof o.a !== "number") return 0; by2(by); const x: number = o.a; return x; }
const v: any = { a: 1 }; console.log(through(v, new Not(v, "a")), through(v, new Putting(v, ["a"].join(""))));
const t: any = { a: 1 }, k = ["a"].join("");
if (typeof t.a === "number") { inner(t, k); const x: number = t.a; console.log(x); }
const u: any = { a: 1 };
if (typeof u.a === "number") { u[k] = "s"; const x: number = u.a; console.log(x); }
export {};

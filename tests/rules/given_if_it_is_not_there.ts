// open: 11:1, 11:76, 12:1, 12:81, 13:1, 13:73, 14:1, 14:64, 15:81, 16:1, 16:109, 17:1, 17:79, 18:1, 18:86, 20:1, 20:101, 22:88, 24:135
// Behind `x ??= v`, `x ||= v` and `x &&= v` a variable is what has been given or what has passed the test.
class N { k = 1; }
const out: any[] = [], some = (v: any): any => v;
function lazy(n: number): N { let r: N | undefined; for (let i = 0; i < n; i++) { r ??= new N(); const s: N = r; out.push(s); } return r ?? new N(); }
function or(c: any): N { let r: N | undefined | 0 = c ? new N() : 0; r ||= new N(); const s: N = r; return s; }
function given(c: N | undefined): N { c ??= new N(); const s: N = c; return s; }
function both(c: any): N { let r: N | undefined = c ? new N() : undefined; r &&= new N(); if (r) { const s: N = r; return s; } return new N(); }
out.push(lazy(2), or(1), or(0), given(undefined), given(new N()), both(1), both(0));
// (what is given is itself nothing, or it is set again)
function nothing(c: any): N { let r: any = c; r ??= some(undefined); const s: N = r; return s; }
function inside(c: any): N { let r: any = c; r ??= (r = undefined, null); const s: N = r; return s; }
function after(c: any): N { let r: any = c; r ??= new N(); r = c; const s: N = r; return s; }
function and(c: any): N { let r: any = c; r &&= new N(); const s: N = r; return s; }
function rounds(): N { let r: any; for (let i = 0; i < 2; i++) { if (i) { const s: N = r; out.push(s); } r ??= new N(); r = undefined; } return new N(); }
function closed(c: any): N { let r: any = c; const g = (): void => { r = null; }; r ??= new N(); g(); const s: N = r; return s; }
function maybe(c: any): N { let r: any = c; if (c === 5) r ??= new N(); const s: N = r; return s; }
function caught(c: any): N { let r: any = c; try { r ??= thrown(); } catch { } const s: N = r; return s; }
function thrown(): N { throw new Error("x"); }
function meanwhile(c: any): N { let r: any = c; if (typeof r === (r = undefined, "object")) { const s: N = r; return s; } return new N(); }
out.push(meanwhile(new N()));
for (const f of [nothing, inside, after, and, rounds, closed, maybe, caught]) out.push(f(undefined));
// (parentheses and casts say nothing else of it)
function around(c: any): N { let r: any = c, q: any = c, p: any = c; (r) ??= new N(); (q as any) ||= new N(); (p)! &&= new N(); const s: N = r, t: N = q; if (p) { const u: N = p; out.push(u); } out.push(s); return t; }
out.push(around(undefined), around(0), around(new N()));
export {};

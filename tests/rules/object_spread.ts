// open: 8:65, 8:77, 9:108, 9:120, 9:132, 10:66, 10:78, 11:33, 11:46, 11:104, 12:50, 12:86, 12:184, 12:196, 13:65, 13:99, 13:207, 14:74, 14:86, 14:117, 15:60, 15:144, 16:76, 16:203
// `{ ...o }` has what o has itself: the fields of an instance and not its methods, what its own accessors give, and all that
// something from outside may have. The rest of a pattern has all but what the pattern names.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B(), o: any = { k: a }; let out = "";
const see = (...xs: any[]): void => { for (const x of xs) out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
{ const s: any = { x: a, y: b, ...{ y: a, z: b } }, u: A = s.x, v: A = s.y, w: A = s.z, none: A | undefined = s.q; see(u, v, w, none); }
class P { f: any = b; m(): any { return b; } get g(): any { return b; } } { const s: any = { ...new P() }, u: A = s.f, v: A = s.m, w: A = s.g; see(u, v, w); }
{ const s: any = { ...{ get g(): any { o.k = b; return b; } } }, u: A = s.g, k: A = o.k; see(u, k); }
{ const s: any = { ...[a, b] }, u: A = s[0], v: A = s["1"]; see(u, v); } { const s: any = { ..."ab" }, u: A = s[0]; see(u); } { const s: any = { ...null, ...undefined, ...1 as any, x: a }, u: A = s.x; see(u); }
{ const { p, ...r }: any = { p: b, q: a, s: b }, u: A = r.q, v: A | undefined = r.p, w: A = r.s; see(u, v, w, p); } { let p: any, r: any; ({ p, ...r } = { p: 1, q: b } as any); const u: A = r.q, v: A = r.p; see(u, v, p); }
function rest({ x, ...r }: any): any { return [x, r]; } { const u: A = rest({ x: a, y: b })[1].y, v: A = rest({ x: b, y: a })[1].x; see(u, v); } for (const { y, ...r } of [{ y: 1, z: b }] as any[]) { const u: A = r.z; see(u, y); }
{ const s: any = { ...JSON.parse('{"x":1,"toString":2}'.trim()), y: a }, u: A = s.x, v: A = s.y, t: any = { ...s }, w: A = t.z; see(u, v, w); if ("q" in s) see(a); else see(1); }
{ const s: any = { ...{ x: a }, x: b }, t: any = { ...s }, u: A = t.x; s.x = a; t.x = a; see(u); const same: any = { ...t }; same.n = b; const v: A = t.n; see(v); }
{ const s: any = { ...{ set w(_: any) { } }, z: b }; if ("w" in s) { const x: A = s.z; see(x); } if (!("q" in s)) see(s.w); } { const s: any = { ...{ get g(): any { return a; }, p: b }, ...new Map() }, u: A = s.g; see(u); }
console.log("", out);

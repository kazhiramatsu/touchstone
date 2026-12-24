// open: 6:65, 8:18, 8:35, 8:78, 8:144, 9:21, 9:26, 9:45, 10:9, 10:19, 12:117, 16:70, 16:136, 18:35, 22:57, 22:98
// Members that are worked out as the enum's statement runs, and enums that a function makes anew with each call.
class A { a = "a"; } class B { b = "b"; } class C { c = "c"; } class D { d = "d"; }
let out = "";
const say = (v: unknown): void => { out += String(v) + " "; };
enum Held { p = new A() as any, q = "ab".length, r = q + 1, s = [q, r].length + 2, t = (() => r)() + 2, u = new B() as any }
const by: any = { q: new A(), r: new B(), s: new C(), t: new D() };
{ const v: any = Held.p, w: any = Held.u; if (typeof v === "object") { const x: B = v; say((x as any).a); } if (typeof w === "object") { const x: A = w; say((x as any).b); } }
{ const z: any = by[Held[Held.r]], n: any = Held[4]; say(z.b); say(n); }
{ const w: A = by[Held[5]]; say((w as any).d); }              // any member of a number may have this one
function made(v: any): any { enum Local { a = v, b = 7 } return Local; }
{ const one = made(new C()), two = made("7"), v: any = one.a, w: any = two["7"]; if (typeof v === "object") { const x: A = v; say((x as any).c); } say(w); say(one === two); }
function which(k: number): any {
  switch (k) { case 1: enum In { a = new C() as any } default: enum In { b = new D() as any } return In; }
}
{ const { a, b }: any = which(1); if (typeof a === "object") { const x: A = a; say((x as any).c); } if (typeof b === "object") { const x: A = b; say((x as any).d); } say(which(1) === which(1)); }
function late(): any { return After; }                        // nothing, before its statement has run
if (late() === undefined) { const x: A = new B() as any; say((x as any).b); }
enum After { a = 1 } say(late().a); say(typeof After);
// a second declaration whose members nobody reads runs all the same
let kept: any; const keep = (v: any): any => { kept = v; return 3; };
enum Said { a = 1 } enum Said { b = keep(new C()) } say(Said.a); if (kept !== undefined) { const x: A = kept; say((x as any).c); }
console.log(out);

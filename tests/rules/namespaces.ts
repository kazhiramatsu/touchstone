// open: 9:64, 10:18, 10:58, 11:1, 11:33, 11:67, 14:62, 14:62, 15:18, 15:61, 15:107, 15:107, 15:155, 19:53, 19:77, 20:62, 20:155, 20:201, 20:209, 20:209, 20:253, 23:18, 23:58, 23:100, 23:140, 23:172, 23:207, 25:55, 25:95, 26:90, 26:104, 27:18, 27:18, 27:53, 29:26, 29:81, 32:63, 32:155
// A namespace is an object that its statement fills in: what it exports is a property, by whatever name one gets at it.
class A { a = "a"; } class B { b = "b"; } class C { c = "c"; } class D { d = "d"; } class E { e = "e"; } class F { f = "f"; } class G { g = "g"; }
const out: any[] = [], say = (v: any): void => { out.push(v); };
function early(): any { return Late; }                                              // nothing, before its statement has run
say(early()); namespace Late { export let v: any = 1; } say(typeof early());
// a variable that is exported is one, inside and outside
namespace N { export let v: any = new A(), w: any; export function inside(): any { return v; } export const put = (x: any): void => { v = x; }; }
{ const x: any = (N as any).v; if (x instanceof A) say(x.a); } N.put(new B());
{ const x: any = N.inside(); if (x instanceof B) { const y: A = x as any; say((y as any).b); } }
N.w = new C(); { const x: any = N.w; if (x !== undefined) { const y: A = x; say((y as any).c); } }
// two declarations of one name are one object, and so is what stands in them
namespace N { export let more: any = new D(); export namespace In { export let deep: any = new E(); } }
namespace N { export namespace In { export let deeper: any = N.In.deep; } }
{ const x: any = N.more; if (typeof x === "object") { const y: A = x; say((y as any).d); } const z: any = N.In.deeper; if (typeof z === "object") { const y: A = z; say((y as any).e); } }
// beside a function, a class or an enum it fills that in
function fn(): any { return new F(); } namespace fn { export let kept: any = fn(); }
class Held { static own: any = 1; at: any = new G(); } namespace Held { export const first: any = new Held().at; }
enum Kind { a } namespace Kind { export const of = (k: Kind): any => (k === Kind.a ? new B() : 1); }
{ const x: any = fn.kept; if (typeof x === "object") { const y: A = x; say((y as any).f); } const z: any = Held.first; if (typeof z === "object") { const y: A = z; say((y as any).g); } const k: any = Kind.of(Kind.a); if (typeof k === "object") { const y: A = k; say((y as any).b); } }
// what is exported is called for the namespace, and a function of the namespace's own for nothing
namespace T { export let self: any = function (this: any): any { return this; }; function bare(this: any): any { return this; } export const a: any = self(), b: any = bare(), c: any = self?.(), d: any = (0, self)(); }
{ const x: any = T.a; if (typeof x === "object") { const y: A = x; say(typeof y); } const z: any = T.c; if (typeof z === "object") { const y: A = z; say(typeof y); } if ((T.b ?? T.d) !== undefined) { const y: A = 1 as any; say(y); } }
// whoever has the object may store into it, and an inner name is another variable
const any: any = N; any.v = new C(); { const x: any = N.inside(); if (x instanceof C) { const y: A = x as any; say((y as any).c); } }
namespace P.Q { export let v: any = new A(); { const v: any = new B(); say(v.b); } const w: A = v; say(w.a); [v] = [new B()]; ({ q: v } = { q: new B() }); for (v of [new D()]) say({ v }.v.d); }
{ const x: any = P.Q.v; if (x instanceof D) { const y: A = x as any; say((y as any).d); } }
// what a namespace declares by a type has to be so
namespace W { export let typed: A = new A(); } (W as any).typed = new B(); say((W.typed as any).b);
// what is there by the name of an inner one is filled in, whoever put it there, and a class is its property too
const filled: any = {}; namespace R { export class Made { at: any = new E(); } } (R as any).In = filled; namespace R { export namespace In { export let v: any = new F(); } }
{ const x: any = filled.v; if (typeof x === "object") { const y: A = x; say((y as any).f); } const M: any = (R as any).Made; if (M !== undefined) { const y: A = new M().at; say((y as any).e); } }
namespace Only { export type X = A; } namespace Only { export interface Y { x: Only.X } }
console.log(out);

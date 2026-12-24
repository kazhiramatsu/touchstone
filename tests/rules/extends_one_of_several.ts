// open: 6:11, 9:31, 9:50, 9:115, 9:134, 12:36, 12:47, 12:65, 12:83, 12:101, 12:120, 16:63, 16:75, 16:87, 18:13, 20:37, 20:59, 21:112, 23:13, 25:13, 25:35, 25:94, 26:68, 26:91, 28:64, 28:102, 28:199, 28:209, 30:176, 30:194, 32:60, 32:96, 35:19, 35:51, 35:66, 36:147, 38:90, 38:167
// A class may extend one of several, as that of a mixin does which is used for two: then it is as many classes, and an
// instance has what stands above its own.
const any = (x: any): any => x;
let out = "";
class A { a = "a"; } class B { b = "b"; } class G { g = "g"; } class H { h = "h"; }
const see = (x: any): void => { out += x === undefined ? "." : x instanceof A ? "A" : x instanceof B ? "B" : x instanceof G ? "G" : x instanceof H ? "H" : "o"; };
// fields, methods, statics and `super`, each of its own class above
{ class P { p: any = new G(); up(): any { return this.p; } static s: any = new G(); } class Q { q: any = new H(); up(): any { return this.q; } static s: any = new H(); }
  const mix = (C: any): any => class M extends C { me(): any { return this; } over(): any { return super.up(); } static over(): any { return super.s; } };
  const MP = mix(P), MQ = mix(Q), p = new MP(), q = new MQ();
  const p1: P = p, p2: P = p.me(), p3: P = q, x1: G = p.over(), x2: H = q.over(), x3: H = p.over(), y1: G = MP.over(), y2: G = MQ.over(); see(p1); see(p2); see(p3); see(x1); see(x2); see(x3); see(y1); see(y2); }
// `super(...)` gives each constructor what it is given
{ class P { p: any; constructor(p: any) { this.p = p; } } class Q { q: any; constructor(q: any) { this.q = q; } }
  const mix = (C: any): any => class M extends C { constructor(...all: any[]) { super(...all); } };
  const p = new (mix(P))(new G()), q = new (mix(Q))(new H()), x: G = p.p, y: H = q.q, z: G = q.q; see(x); see(y); see(z); }
// a mixin on itself, and a class below that
{ class P { p = 1; } const mix = (C: any): any => class M extends C { m: any = new G(); };
  const One = mix(P), Two = mix(One); class L extends Two { l: any = new H(); }
  const l = any(new L()), x: P = l, y: G = l.m, z: L = l, w: L = new Two(); see(x); see(y); see(z); see(w); }
{ class P { up(): any { return new G(); } } const mix = (C: any): any => class M extends C { up(): any { const x: G = super.up(); see(x); return new H(); } }; const One = mix(P), Two = mix(One); new Two().up(); }
// an instance of one is none of the other
{ class P { p = 1; } class Q { q = 1; } const mix = (C: any): any => class M extends C { }; const x: any = new (mix(P))(), K = mix(Q); if (x instanceof P) { const y: P = x; see(y); } else { const y: P = x; see(y); } if (x instanceof K) { const y: Q = x; see(y); } }
// getters, and a hook that a class below writes
{ class P { get v(): any { return this.hook(); } hook(): any { return new G(); } } class Q { get v(): any { return new H(); } } const mix = (C: any): any => class M extends C { get w(): any { return super.v; } };
  class L extends mix(P) { hook(): any { return new A(); } } const x: G = any(new L()).w, y: H = new (mix(Q))().w; see(x); see(y); }
// what a constructor above returns
{ class P { constructor() { return any(new G()); } } class Q { q = 1; } const mix = (C: any): any => class M extends C { m: any = new H(); }; const p: any = new (mix(P))(), q: any = new (mix(Q))(), x: G = p, y: H = p.m, z: Q = q; see(x); see(y); see(z); }
// the library's, and the program's
{ class P { message: any = new G(); } const mix = (C: any): any => class M extends C { }; const e: any = new (mix(TypeError))("t"), p: any = new (mix(P))(), x: TypeError = e, y: G = p.message, z: P = e; see(x); see(y); see(z); }
// what cannot be extended throws
{ const go = (C: any): void => { try { class M extends C { m = 1; } const x: A = any(new M()), y: B = any(new M()); see(x); see(y); } catch { out += "!"; } }; go(A); go(3); go({}); go(() => 1); }
// a property of an object, or of a namespace, may not be there yet: that throws as well
namespace N { export class C { c = 1; } }
{ class D extends N.C { } const x: N.C = new D(), y: D = any(new N.C()); see(x); see(y); }
{ const o: any = {}; try { class D extends o.K { } new D(); } catch { out += "!"; } o.K = A; class D2 extends o.K { } const x: A = any(new D2()), y: B = any(new D2()); see(x); see(y); }
// a class that extends itself is never made
{ const go = (f: () => any): any => { try { return f(); } catch { out += "!"; } }; const x: A = go(() => { /* @ts-ignore */ class C extends C { } return new C(); }), y: A = go(() => { /* @ts-ignore */ class C extends D { } class D extends C { } return new D(); }); see(x); see(y); }
console.log(out);

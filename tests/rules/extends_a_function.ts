// open: 8:53, 9:59, 9:71, 9:93, 11:192, 11:206, 13:97, 15:169, 15:186, 15:206, 16:86, 16:119, 16:154, 17:65, 17:98, 18:113, 18:131, 19:106, 19:166, 21:50, 21:93, 21:118, 21:140, 22:27, 22:37, 22:49, 22:61, 24:114, 25:62, 25:95, 27:113, 27:146, 29:185, 29:197, 29:219, 31:144, 31:265, 31:277
// A class may extend a function: `super(...)` calls it for the instance, and what stands under its `prototype` is above that.
const any = (x: any): any => x;
let out = "";
class A { a = "a"; } class B { b = "b"; } class G { g = "g"; } class H { h = "h"; }
const see = (x: any): void => { out += x === undefined ? "." : x instanceof A ? "A" : x instanceof B ? "B" : x instanceof G ? "G" : x instanceof H ? "H" : typeof x === "function" ? "f" : "o"; };
// what it puts on `this`, what it is given, with a constructor and without
{ function F(this: any, v: any) { this.v = v; const me: A = this; see(me); } class D extends any(F) { w: any = new B(); } class E extends any(F) { constructor(v: any) { super(v); } }
  const d = any(new D(new G())), e = any(new E(new H())), x: G = d.v, y: B = d.w, z: D = d, u: G = e.v; see(x); see(y); see(z); see(u); }
// its methods, by the instance and by `super`
{ function F(this: any) { } F.prototype.m = function (this: any): any { return this.k; }; class D extends any(F) { k: any = new G(); up(): any { return super.m(); } } const d = any(new D()), x: G = d.m(), y: H = d.up(); see(x); see(y); }
// another `prototype`
{ function F(this: any) { } F.prototype = any({ q: new G() }); class D extends any(F) { } const x: H = any(new D()).q; see(x); }
// what it holds itself, whenever that came, under a name that is worked out too, and its getters
{ function F(this: any) { } any(F).s = new G(); class D extends any(F) { static own: any = new B(); static up(): any { return super.s; } } any(F).late = new H(); const x: H = any(D).s, y: G = any(D).late, z: H = any(D).up(); see(x); see(y); see(z); }
{ function F(this: any) { } any(F)["n" + out.length] = new G(); any(F)[3] = new H(); class D extends any(F) { } const x: B = any(D)["n" + (out.length)], y: B = any(D)[3]; see(x); see(y); }
{ function F(this: any) { } any(F)["n" + out.length] = new G(); class D extends any(F) { } const x: B = any(D).n1; see(x); }
{ function F(this: any) { } class D extends any(F) { } for (let i = 0; i < 2; i++) { any(F)[i] = new G(); const x: B = any(D)[i], y: G = any(D)[i]; see(x); see(y); } }
{ function F(this: any) { } Object.defineProperty(F, "g", { get(this: any): any { return this.own; } }); class D extends any(F) { static own: any = new G(); } const x: H = any(D).g; see(x); }
// what it returns is what `new` gives, with the fields of the class, and of those below
{ function F(this: any): any { return new G(); } class D extends any(F) { d: any = new H(); constructor() { super(); this.e = new A(); } } class E extends D { f: any = new B(); }
  const o = any(new E()), x: D = o, y: B = o.d, z: B = o.e, w: A = o.f; see(x); see(y); see(z); see(w); }
// `new.target`, and what the class inherits from
{ function F(this: any): void { this.t = new.target; } class D extends any(F) { static s: any = new G(); } const x: H = any(new D()).t.s; see(x); }
{ function F(this: any) { } class D extends any(F) { } const x: H = Object.getPrototypeOf(D), y: H = Object.getPrototypeOf(D.prototype); see(x); see(y); }
// `instanceof` the function
{ function F(this: any) { } class D extends any(F) { } const d = any(new D()); if (d instanceof any(F)) { const x: B = d; see(x); } else { const x: B = d; see(x); } }
// one mixin on a function and on a class
{ function F(this: any) { this.v = new G(); } class P { v: any = new H(); } const mix = (C: any): any => class M extends C { }; const f: any = new (mix(F))(), p: any = new (mix(P))(), x: H = f.v, y: G = p.v, z: P = p, w: P = f; see(x); see(y); see(z); see(w); }
// and that mixin on what it has made of the function
{ function F(this: any) { this.v = new G(); } class P { v: any = new H(); } const mix = (C: any): any => class M extends C { me(): any { const x: P = this; see(x); return super.me; } }; const One = mix(F), Other = mix(P), Two = mix(One); const t: any = new Two(), x: A = t.v, y: A = t.me(); see(x); see(y); new Other().me(); }
console.log(out);

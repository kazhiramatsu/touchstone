// open: 8:53, 9:93, 11:206, 13:97, 15:169, 15:186, 15:206, 16:86, 16:119, 16:154, 17:106, 17:166, 19:50, 19:93, 19:140, 20:27, 20:37, 20:49, 20:61, 22:114, 23:62, 23:95, 25:113, 25:146, 27:185, 27:197, 27:219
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
console.log(out);

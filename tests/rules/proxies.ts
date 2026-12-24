// open: 4:11, 4:40, 5:12, 6:11, 9:7, 9:18, 9:36, 9:75, 9:97, 9:113, 11:29, 11:52, 12:113, 12:139, 12:175, 13:7, 13:41, 13:55, 14:49, 14:103, 14:120, 15:7, 15:16, 15:73, 16:56, 16:57, 17:27, 17:44, 17:59, 17:140
// A proxy is something from outside, and what stands behind it has gone out together with what answers for it: any operation may
// call any of that with all that is there. `instanceof` finds in it what it finds in that.
class A { a = 1; kept: any = new A2(); m(): any { return this; } }
class A2 { two = 2; }
class B { b = 2; }
let got: any = new A(), stored: any = new A(), self: any = new A(), args: any = new A(), made: any = new A();
const target = new A(), p: any = new Proxy(target, { get(t: any, k: any, r: any): any { got = r; return t[k]; }, set(_: any, _k: any, v: any): boolean { stored = v; target.kept = v; return true; } });
const x1: A = p, x2: number = p.a, x3: A = p.m(); p.kept = new B(); const x4: A2 = target.kept, x5: A = stored, x6: A = got;
console.log(x1 instanceof A, x2, x3 === p, x4, x5, x6 === p);
if (p instanceof A) { const is: A = p; console.log(is.a); }
const f: any = new Proxy(function (this: any, v: any): any { self = this; return v; }, { apply(t: any, to: any, all: any[]): any { args = all[0]; return Reflect.apply(t, to, all); } });
const y1: A = f.call(new B(), new B()), y2: A = args, y3: A = self; console.log(y1, y2, y3);
const C: any = new Proxy(B, { construct(t: any, all: any[]): any { made = new t(); return made; } }), z1: A = new C(), z2: A = made; console.log(z1, z2, new C() instanceof B);
const { proxy, revoke } = Proxy.revocable({ of: new B() } as any, { }), w: A = proxy.of; revoke(); console.log(w);
try { console.log(proxy.of); } catch (e) { console.log((e as Error).name); }
const xs: any = new Proxy([new B()], { }), v1: A = xs[0], v2: number = xs.length; let v3: any = new A(); for (const v of xs) v3 = v; const v4: A = v3; console.log(v1, v2, v4, Array.isArray(xs));

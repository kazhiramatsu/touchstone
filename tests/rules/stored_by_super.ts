// open: 11:45, 15:43, 17:98, 19:48, 23:18, 24:6, 24:23, 25:16, 27:6, 30:49, 33:132, 33:147, 36:6, 37:6, 42:64, 42:79, 44:6, 44:18, 45:6, 45:29, 49:18, 50:52, 51:18, 51:31, 56:47, 61:115, 64:6, 65:6, 66:6, 67:6, 68:6, 72:23, 72:63, 73:23, 75:6, 75:19, 76:6, 79:40, 81:6, 82:6, 86:6, 93:15, 96:14, 99:17
// `super.k = v` runs a setter that is found above the method's home, for `this`; and where none is, `this` gets a property of
// its own, whatever accessor its class has there.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), right: any = new A();

class P { kept: any = right; }
class C extends P {
  stores(): void { super.kept = there; used(this.kept); }
  gives(): any { return (super.other = there); }
  get mine(): any { return right; }
  set mine(v: any) { used(v); }
  past(): void { super.mine = there; used(this.mine); }
  tested: any = right;
  behind(): void { if (this.tested instanceof A) { used(this.tested); super.tested = there; used(this.tested); } }
  steps: any = 1;
  counts(): void { super.steps ??= there; used(this.steps); }
  inside(): void { (() => { super.within = there; })(); }
}
const c: any = new C();
c.stores(); used(c.kept);
used(c.gives()); used(c.other);
c.past(); used(c.mine);
c.behind(); c.counts(); c.inside();
used(c.within);

// a setter that is found above runs for `this`, and the class's own does not
class S { at: any = right; set v(x: any) { used(x); this.at = x; } get v(): any { return this.at; } }
class M extends S { override set v(x: any) { void x; } override get v(): any { return right; } }
class T extends M { put(): void { super.v = right; } }
class U extends S { override set v(x: any) { void x; } override get v(): any { return right; } put(): void { super.v = there; used(super.v); used(this.v); } }
const t: any = new T(), u: any = new U(); t.put(); u.put();
used(t.at);
used(u.at);
used(u.v);

// in what is static `this` is the class itself
class F { static at: any = right; static set v(x: any) { this.at = x; } static get v(): any { return this.at; } }
class G extends F { }
class H extends G { static put(): void { super.v = there; used(super.v); used(this.at); } static some: any = (super.more = there); static none(): void { super.at = right; } }
H.put(); H.none();
used(H.at); used(F.at);
used((H as any).more); used(H.some);

// and in an object literal the object
const o: any = { stores() { super.kept = there; } };
o.stores(); used(o.kept);
const p: any = { __proto__: { set u(x: any) { used(x); (this as any).got = x; } }, stores() { super.u = there; } };
p.stores(); used(p.got); used(p.u);

// what is no object is given nothing: that throws
const nobody: any = { put() { super.x = there; } }.put;
for (const by of [undefined, 1, "a"]) try { nobody.call(by); } catch { }
const some: any = {}; nobody.call(some); used(some.x);

// it is a target like any other
class V extends P {
  all(): void { [super.one, ...super.rest] = [there, there]; ({ q: super.two, r: super.three = there } = { q: there } as any); for (super.four of [there]); }
  steps(): void { super.many = { valueOf(): any { used(there); return 1; } }; super.many++; super.many += 1; used(this.many); }
}
const v: any = new V(); v.all(); v.steps();
used(v.one);
used(v.rest[0]);
used(v.two);
used(v.three);
used(v.four);

// what stands two above, given there by the library
class X0 { } class X1 extends X0 { } class X2 extends X1 { put(): void { super.z = there; } gets(): any { return super.y; } }
Object.defineProperty(X0.prototype, "z", { set(x: any) { used(x); (this as any).zz = x; } });
Object.defineProperty(X0.prototype, "y", { get(): any { return (this as any).yy; } });
const x2: any = new X2(); x2.put(); x2.yy = there;
used(x2.zz); used(x2.z);
used(x2.gets());

// below a class of the library's
class E1 extends Error { put(): void { super.message = there; super.more = there; } }
const e1: any = new E1(); e1.put();
used(e1.message);
used(e1.more);

// a function is an object, too
const f: any = (): void => { }; nobody.call(f);
used(f.x);

// `__proto__` is what all objects have from the library, and gives `this` another prototype
const r: any = {
  // @ts-ignore
  put(): void { super.__proto__ = { held: there }; },
};
r.put(); used(r.held);

// what the class above says of the property is asked, as it is for this one
class W<T> { f: T | undefined; }
class W1 extends W<A> {
  // @ts-ignore
  put(): void { super.f = there; }
}
new W1().put();

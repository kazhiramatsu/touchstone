// open: 4:49, 5:107, 8:9, 9:9, 10:9
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; } class E { e = 5; } class F { f = 6; } class G { g = 7; } class H { h = 8; }
// `Object[level]` is what the name says, be it one of several; under a number or nothing it has nothing.
for (const level of ["freeze", "seal"]) { const x: A = (Object as any)[level](new B()); console.log(x); }
for (const level of ["values", undefined, 3] as any[]) { const f = (Object as any)[level]; if (f) { const x: C = f({ k: new D() })[0]; console.log(x); } }
// `({}).constructor` is `Object`, which a constant may hold, and its functions may be had from that.
const O: any = ({}).constructor, freeze = O.freeze, seal = O["seal"], name = "preventExtensions";
{ const x: E = freeze(new F()); console.log(x); }
{ const x: G = seal(new H()); console.log(x); }
{ const x: B = Object[name](new A()) as any; console.log(x); }
// in part: 10:16

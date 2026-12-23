// no rule: 4:79, 5:102
// (an object of the program's may have a `constructor` itself, and what the name says may be another function of the library's)
class C { c = 3; } class D { d = 4; } class G { g = 7; } class H { h = 8; }
{ const own: any = ({ constructor: () => new C() }).constructor; const x: D = own(); console.log(x); }
for (const level of ["freeze", "fromEntries"]) { const f: any = (Object as any)[level]; const x: H = f([["k", new G()]]).k; console.log(x); }

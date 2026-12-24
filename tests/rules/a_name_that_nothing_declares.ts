// open: 5:35, 7:9
// In a script such a name stands on the global object once something is assigned to it. In a module that throws.
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; } class E { e = 5; } class F { f = 6; }
try { notDeclared = new B(); } catch (e) { console.log(e.name); }
if (globalThis.notDeclared) { let x: A | undefined = globalThis.notDeclared; console.log(x); }
let got: any; try { [neither] = [got = new D()]; } catch (e) { console.log(e.name); }
{ const x: C | undefined = got; console.log(x); }

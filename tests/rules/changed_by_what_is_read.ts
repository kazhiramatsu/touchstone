// open: 4:14, 4:30
// Code that runs where something is read: a getter that `super.g` runs, which stores a tested property.
class A2 { a = 1; } class B2 { b = 2; }
function use(x: A2) { return x.a; }
const box: { v: A2 | B2 } = { v: new A2() };
class P2 { get g() { box.v = new B2(); return 1; } }
class C2 extends P2 {
  m() { if (box.v instanceof A2) { super.g; console.log(use(box.v)); } }
}
new C2().m();

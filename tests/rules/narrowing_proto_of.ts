// open: 11:9
// Mutating a class prototype via `Object.getPrototypeOf(w)` (`userProto`) MUST disable `callm` method dispatch.
class A { readonly tag = "A"; }
class Box { expr: A | undefined = new A(); }
const box = new Box();
class W { write(): void {} }
const w = new W();
Object.getPrototypeOf(w).write = () => { box.expr = undefined; };
if (box.expr !== undefined) {
  w.write();
  const x: A = box.expr;
  console.log(x);
}

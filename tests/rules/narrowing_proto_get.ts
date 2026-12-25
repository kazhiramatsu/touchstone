// open: 7:1, 11:9
// Overwriting `C.prototype.m` (`get("prototype")`) MUST disable prototype-based `callm` method dispatch.
class A { readonly tag = "A"; }
class Box { expr: A | undefined = new A(); }
const box = new Box();
class W { write(): void {} }
W.prototype.write = () => { box.expr = undefined; };
const w = new W();
if (box.expr !== undefined) {
  w.write();
  const x: A = box.expr;
  console.log(x);
}

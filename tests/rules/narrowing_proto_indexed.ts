// open: 12:9
// Reading `W[dynKey]` where `dynKey === "prototype"` (`protoIndexedGuard`) MUST invalidate `callm` method dispatch.
class A { readonly tag = "A"; }
class Box { expr: A | undefined = new A(); }
const box = new Box();
class W { write(): void {} }
const dynKey: string = Math.random() >= 0 ? "prototype" : "other";
(W as any)[dynKey].write = () => { box.expr = undefined; };
const w = new W();
if (box.expr !== undefined) {
  w.write();
  const x: A = box.expr;
  console.log(x);
}

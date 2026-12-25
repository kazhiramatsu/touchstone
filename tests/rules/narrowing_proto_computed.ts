// open: 12:9
// Computed instance method `[dynName]()` (`computedProtoMembers`) MUST disable `callm` method dispatch.
class A { readonly tag = "A"; }
class Box { expr: A | undefined = new A(); }
const box = new Box();
const dynName: string = Math.random() >= 0 ? "write" : "other";
class Base { write(): void {} }
class Sub extends Base { [dynName](): void { box.expr = undefined; } }
const w: Base = new Sub();
if (box.expr !== undefined) {
  w.write();
  const x: A = box.expr;
  console.log(x);
}

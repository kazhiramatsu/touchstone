// open: 9:5, 13:9
// Reassigned constructor expression `new DynC()` MUST invalidate narrowing.
class A { readonly tag = "A"; }
class Box { expr: A | undefined = new A(); }
const flag = Math.random() >= 0;
const b = new Box();
class GoodC {}
class BadC { constructor() { b.expr = undefined; } }
let DynC: typeof GoodC = GoodC;
if (flag) DynC = BadC;
if (b.expr !== undefined) {
  new DynC();
  const x: A = b.expr;
  console.log(x);
}

// open: 14:9
// Numeric-string getter `get "-1"()` MUST set `numbered = true` so `obj[n]` with numeric `n = -1` invalidates narrowing.
class A { readonly tag = "A"; }
class Box { expr: A | undefined = new A(); }
const box = new Box();
class NegGetter {
  get "-1"(): number { box.expr = undefined; return 0; }
}
const ng: any = new NegGetter();
let idx: number = -1;
if (Math.random() < 0) idx = -2;
if (box.expr !== undefined) {
  void ng[idx];
  const x: A = box.expr;
  console.log(x);
}

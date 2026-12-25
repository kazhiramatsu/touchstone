// open: 17:7
// A guarded accessor (`set evil`) that calls both a clean helper method and an arbitrary callback (`cb()`)
// MUST fail `guardedBy` on `e.any` so `b.expr` is NOT falsely narrowed across `cs.evil = () => { b.expr = undefined; }`.
export {};
class A { readonly tag = "A"; }
class Box { expr: A | undefined = undefined; }
class Rare { x = 1; }
class CbSetter {
  private rare: Rare | undefined = undefined;
  rareOrNew(): Rare { let g = this.rare; if (g === undefined) { g = new Rare(); this.rare = g; } return g; }
  set evil(cb: () => void) { this.rareOrNew(); cb(); }
}
const b = new Box();
const cs = new CbSetter();
b.expr = new A();
cs.evil = () => { b.expr = undefined; };
const x: A = b.expr;
console.log(x);

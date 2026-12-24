// T2: the root's field is not immune to a sibling behind a class type: a STORE through a parameter typed A
// (a field A declares, sixth of its own) on a smaller sibling B lands past B's end, on the next B's `items`,
// the root's proven field. For the proof the store is "through its class", A.g5, and lowers nothing of P.
class P {
  items: number[] = [1, 2, 3];
  count(): number { return this.items.length; }
  first(): number | undefined { return this.items[0]; }
}
class A extends P {
  g0: unknown = 0; g1: unknown = 0; g2: unknown = 0; g3: unknown = 0; g4: unknown = 0; g5: unknown = 0;
}
class B extends P { }
function setG5(a: A, v: unknown): void {
  for (let i = 0; i < 1; i++) a.g5 = v;      // (the loop keeps the function from being inlined)
}
const keep: P[] = [];
const real = new A();
setG5(real, "fine");
let out = "";
for (let k = 0; k < 2; k++) {
  const b1 = new B();
  const b2 = new B();
  keep.push(b1); keep.push(b2);
  const last: P | undefined = keep[keep.length - 2]; if (last instanceof A) setG5(last, 42);   // a downcast that is wrong for this value (tests/open_cases/typed_receivers)
  const victim: P | undefined = keep[keep.length - 1];
  if (victim) {
    try { out += String(victim.count()); } catch (e) { out += String(e).split(":")[0] ?? ""; }
    out += " ";
    try { out += String(victim.first()); } catch (e) { out += String(e).split(":")[0] ?? ""; }
  }
  out += ";";
}
console.log(out);

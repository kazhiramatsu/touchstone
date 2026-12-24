// T17: T2 without a cast: an A[] written through its alias typed P[] (an array's covariance) holds a B; a
// function's parameter typed A stores A's sixth field into it, past B's end, on the next B's `items`.
class P {
  items: number[] = [1, 2, 3];
  count(): number { return this.items.length; }
}
class A extends P {
  g0: number = 0; g1: number = 0; g2: number = 0; g3: number = 0; g4: number = 0;
  label: string = "";
}
class B extends P { }
function rename(a: A, v: string): void {
  for (let i = 0; i < 1; i++) a.label = v;      // (the loop keeps the function from being inlined)
}
const ps: P[] = [new A()];
const victims: B[] = [];
let out = "";
for (let k = 0; k < 2; k++) {
  const b1 = new B();
  const b2 = new B();
  ps.push(b1); victims.push(b2);
  for (const p of ps) if (p instanceof A) rename(p, "renamed");
  try { out += String(b2.count()); } catch (e) { out += String(e).split(":")[0] ?? ""; }
  out += ";";
}
console.log(out);

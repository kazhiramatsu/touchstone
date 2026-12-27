// open: 9:13, 11:14, 25:15, 25:39
// in part: 20:7, 23:14
// Prototype mutation disables interprocedural method non-neg int inference.
class Stepper {
  step(i: number): number { return i + 1; }
  run(xs: readonly string[]): number {
    let i = 0, sum = 0;
    while (i < xs.length) {
      const s: string = xs[i];
      i = this.step(i);
      sum += s.length;
    }
    return sum;
  }
}
(Stepper.prototype as any).step = (): number => -1;
try { new Stepper().run(["a", "b"]); } catch { }

// TypedArray.length shadowed via Object.defineProperty returns -1 at runtime.
const u8 = new Uint8Array(2);
Object.defineProperty(u8, "length", { value: -1 });
const xs = ["a", "b"];
const badU = u8.length;
for (let i = badU; i < xs.length; i++) {
  try { const s: string = xs[i]; void s.length; } catch { }
}

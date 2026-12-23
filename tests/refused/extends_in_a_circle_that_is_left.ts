// no rule: 5:13, 6:13
// Two classes that extend each other are never made, unless something else gets there first.
class A { a = 1; }
for (let i = 0; i < 2; i++) {
  try { var V: any = class M1 extends W { }; } catch { V = A; }
  try { var W: any = class M2 extends V { }; } catch { }
}
const x: A = new W();
void x;

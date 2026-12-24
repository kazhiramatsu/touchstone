// open: 12:16, 13:11, 13:24
// A tag is compared with one of several numbers, and the number that a class gives it comes after the values that are asked.
class Other { }
class K0 extends Other { }
class K1 extends Other { kind = -1; }
class K2 { }
class Wanted { w = 1; }
function see(v: unknown): void { console.log(v instanceof Wanted, v); }
function s(n: number): void {
  const all: any[] = [new K0(), new K1(), new K2()];
  for (const x of all) {
    if (n === (x.kind as number)) continue;
    const w: Wanted = (x as Wanted);
    see(w);
  }
}
for (const n of [0, 2, 3]) s(n);

// open: 16:14, 16:33, 30:14, 30:34, 42:14, 42:32
// Unsteady getters on property receivers must invalidate `slice()` copy, `.length = n`, and `indexOf` bounds.
let holes = 0;

let flip1 = false;
class Box {
  readonly small: number[] = [1];
  readonly big: number[] = [1, 2, 3];
  get list(): number[] { flip1 = !flip1; return flip1 ? this.small : this.big; }
}

function badGetterSlice(): void {
  const box = new Box();
  const copy = box.list.slice();
  for (let i = 0; i < box.list.length; i++) copy[i] = 9;
  for (const x of copy) { const n: number = x; if (n === undefined) holes++; }
}

let flip2 = false;
class ShrinkBox {
  readonly a: number[] = [1, 2, 3];
  readonly b: number[] = [1];
  get arr(): number[] { flip2 = !flip2; return flip2 ? this.a : this.b; }
}

function badGetterLength(): void {
  const box = new ShrinkBox();
  const start = box.arr.length;
  box.arr.length = start;
  for (const x of box.b) { const n: number = x; if (n === undefined) holes++; }
}

class LenGetter {
  private n = 0;
  get length(): number { return this.n++ === 0 ? 0 : 4; }
}

function badOtherLenGetter(): void {
  const fake: any = new LenGetter();
  const arr: number[] = [1, 2];
  if (fake.length < arr.length) arr.length = fake.length;
  for (const x of arr) { const n: number = x; if (n === undefined) holes++; }
}

badGetterSlice();
badGetterLength();
badOtherLenGetter();
console.log(holes);

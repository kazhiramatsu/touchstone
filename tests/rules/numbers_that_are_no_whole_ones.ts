// open: 11:14, 11:30, 16:54, 26:14, 26:30, 33:43, 46:2
// A number that is a fraction, or NaN: `x > 1` is no `x >= 2` then, and where a test comes out false NaN may
// be there; and `|=` through a cast, which is asked for what is stored.
{
class A1 { k = 2; a = 1; }
class B1 {
  k: number;
  b = 2;
  constructor(k: number) { this.k = k; }
}
function use(x: A1) { return x.a; }

const n = 3 / 2;
const b = n < 2 ? new B1(n) : new B1(0);
for (const x of [new A1(), b] as (A1 | B1)[]) {
  if (x.k > 1) console.log(x instanceof A1, x.k, use(x as A1));
}
}
{
class A2 { k = 2; a = 1; }
class B2 {
  k: number;
  b = 2;
  constructor(k: number) { this.k = k; }
}
function use(x: A2) { return x.a; }

const n = 0 / 0;
const b = n >= 2 ? new B2(0) : new B2(n);
for (const x of [new A2(), b] as (A2 | B2)[]) {
  if (x.k < 2) {
  } else {
    console.log(x instanceof A2, x.k, use(x as A2));
  }
}
}
{
class A3 { a = 1; }

class Box3 {
  kept: unknown;
  get p(): any { return undefined; }
  set p(v: any) { this.kept = v; }
}
const box = new Box3();
(box.p as A3 | undefined as any) |= 1;
console.log(box.kept);
}

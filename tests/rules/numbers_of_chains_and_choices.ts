// open: 6:1, 7:9, 7:75, 10:7, 15:1, 16:8, 16:67, 19:7, 24:1, 25:8, 25:67, 28:7, 33:1, 35:25, 38:7, 43:14, 43:30, 48:40
// What a test of a number says of `x?.k`, where x may be undefined, in a function that chooses what it makes; of a
// constant on the left; and of a property that the false sides of two tests make NaN.
{
class A1 { k = 5; a = 1; } class B1 { b = 2; }
function make(x: A1 | undefined): A1 {
  if (((x?.k as number) & 3) === 1) {} else { if (x === undefined) return new B1() as unknown as A1; }
  return new A1();
}
const r: A1 = make(undefined);
console.log(r instanceof A1);
}
{
class A2 { k = 7; a = 1; } class B2 { b = 2; }
function make(x: A2 | undefined): A2 {
  if ((x?.k as number) > 5) {} else { if (x === undefined) return new B2() as unknown as A2; }
  return new A2();
}
const r: A2 = make(undefined);
console.log(r instanceof A2);
}
{
class A3 { k = 3; a = 1; } class B3 { b = 2; }
function make(x: A3 | undefined): A3 {
  if ((x?.k as number) < 5) {} else { if (x === undefined) return new B3() as unknown as A3; }
  return new A3();
}
const r: A3 = make(undefined);
console.log(r instanceof A3);
}
{
class A4 { a = 1; } class B4 { b = 2; }
function make(n: number): A4 {
  const LIMIT = 5;
  if (LIMIT > n) return new B4() as unknown as A4;
  return new A4();
}
const r: A4 = make(1);
console.log(r instanceof A4);
}
{
class A5 { k = 2; a = 1; } class B5 { k: number; b = 2; constructor(k: number) { this.k = k; } }
function use(x: A5) { return x.a; }
const v = 0 / 0;
let b = new A5() as A5 | B5;
if (v < 2) {} else if (v >= 2) {} else b = new B5(v);
for (const x of [new A5(), b]) {
  if (x.k < 2) {} else console.log(use(x as A5));
}
}

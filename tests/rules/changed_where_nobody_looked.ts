// open: 8:14, 8:30, 12:12, 24:14, 24:30, 30:62, 39:62, 44:14, 44:30, 49:11, 51:18, 61:14, 61:30, 66:11, 67:29, 75:11, 76:29, 86:14, 86:30
// What changes a property between a test of it and a read, out of sight: an error's stack that a key
// of its own asks for, a variable that a later case or the right side of a pattern assigns first, an array's `pop`, what
// a `Map` and a `Set` are given or lose, and the variable that a `for` goes on with.
{
class A1 { a = 1; }
class B1 { b = 2; }
function use(x: A1) { return x.a; }

const box: { v: A1 | B1 } = { v: new A1() };
const err = new Error("x");
err.name = { toString() { box.v = new B1(); return "E"; } } as unknown as string;
let k = "st";
k += "ack";

if (box.v instanceof A1) {
  (err as unknown as Record<string, unknown>)[k];
  console.log(box.v instanceof A1, use(box.v));
}
}
{
class A2 { k = 1; a = 1; }
class B2 { k = 2; b = 2; }
function use(x: A2) { return x.a; }

let x: A2 | B2 = Math.random() >= 0 ? new A2() : new B2();
const k = x.k;
switch (0 as number) {
  default:
    if (k === 1) console.log("switch:", x instanceof A2, use(x as A2));
    break;
  case (x = new B2(), 1):
    break;
}

let y: A2 | B2 = Math.random() >= 0 ? new A2() : new B2();
const ky = y.k;
let z = 0;
[z = (ky === 1 ? (console.log("destr:", y instanceof A2, use(y as A2)), 1) : 0)] = (y = new B2(), []);
}
{
class A3 { a = 1; }
class B3 { b = 2; }
function use(x: A3) { return x.a; }

function run(arr: number[]) {
  if (arr[0] === 1) {
    arr.pop();
    const k = arr[0];
    if (k === undefined) {
      return use(new B3() as unknown as A3);
    }
  }
  return use(new A3());
}
console.log(run([1]));
}
{
class A4 { a = 1; }
class B4 { b = 2; }
function use(x: A4) { return x.a; }

function runMap(m: Map<string, number>) {
  if (m.size === 0) {
    m.set("k", 1);
    const s = m.size;
    if (s === 1) return use(new B4() as unknown as A4);
  }
  return use(new A4());
}

function runSet(set: Set<number>) {
  if (set.size === 0) {
    set.add(1);
    const s = set.size;
    if (s === 1) return use(new B4() as unknown as A4);
  }
  return use(new A4());
}

console.log(runMap(new Map()), runSet(new Set()));
}
{
class A5 { a = 1; }
class B5 { b = 2; }
function use(x: A5) { return x.a; }

const other: { v: A5 | B5 } = { v: new B5() };
let box: { v: A5 | B5 } = { v: new A5() };
for (let j = 0; box.v instanceof A5; j++, use(box.v)) {
  if (j === 0) box = other;
  else break;
}
}

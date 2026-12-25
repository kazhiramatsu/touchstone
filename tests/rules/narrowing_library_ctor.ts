// open: 15:11, 21:11, 27:13, 27:27, 33:11, 33:25
// in part: 20:48
// A constructor of the library's runs what the program gives it: that of Set calls the `add` of the class below, that of Map asks
// what it is given for an iterator, and those of Error and Date ask it for a text and a number. A class below that writes no
// constructor of its own does the same, however far below.
class A { readonly tag = "A"; }
class Box { expr: A | undefined = new A(); }
const b = new Box();
export {};

class Adds extends Set<number> { override add(n: number): this { b.expr = undefined; return super.add(n); } }
class Below extends Adds {}
if (b.expr !== undefined) {
  new Below([1]);
    const x: A = b.expr;
  console.log(x);
}
b.expr = new A();
if (b.expr !== undefined) {
  new (class extends Map<number, number> {})({ [Symbol.iterator]() { b.expr = undefined; return [][Symbol.iterator](); } });
    const x: A = b.expr;
  console.log(x);
}
b.expr = new A();
class Fault extends Error {}
if (b.expr !== undefined) { const text: any = { toString() { b.expr = undefined; return "x"; } };
  new Fault(text);  const x: A = b.expr;
  console.log(x);
}
b.expr = new A();
class Day extends Date {}
if (b.expr !== undefined) { const time: any = { valueOf() { b.expr = undefined; return 1; } };
  new Day(time);  const x: A = b.expr;
  console.log(x);
}

// open: 5:14, 5:30, 8:12
// Code that runs where an error's stack is read, by a key that a variable of the module holds and that nothing else is
// given: the error's name is made a text there. (Alone in its file: a getter anywhere would run where a variable is the key.)
class A1 { a = 1; } class B1 { b = 2; }
function use(x: A1) { return x.a; }
const box: { v: A1 | B1 } = { v: new A1() };
const err = new Error("x");
err.name = { toString() { box.v = new B1(); return "E"; } } as unknown as string;
let k = "stack";
if (box.v instanceof A1) {
  (err as unknown as Record<string, unknown>)[k];
  console.log(box.v instanceof A1, use(box.v));
}

// open: 10:66, 10:67, 16:20, 16:21
// What was tested may be gone by the time the whole condition has been evaluated.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
const other: P = new B();
function inIf(p: P): string {
  let x = p;
  // x is `other` in the branch, whatever the test said of it
  if (x instanceof A && (x = other) !== undefined) return String((x as A).a);
  return "no";
}
function inFor(p: P): string {
  let x = p, out = "";
  for (let i = 0; x instanceof A && (x = other) && i < 1; i++) {
    out += String(((x as A).a));
  }
  return out;
}
console.log(inIf(new A()), inFor(new A()));

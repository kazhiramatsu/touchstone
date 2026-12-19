// open: 12:18, 12:17, 17:50, 17:49
// A variable that was tested is assigned by a closure, or in the round of a loop before.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }

function byClosure(p: P): string {
  let x = p;
  const change = (): void => { x = new B(); };
  if (!(x instanceof A)) return "no";
  change();
  return String((x as A).a);
}
function nextRound(p: P): string {
  let x = p, out = "";
  if (x instanceof A) {
    for (let i = 0; i < 2; i++) { out += String((x as A).a); x = new B(); }
  }
  return out;
}
function before(p: P): string {
  let x = p;
  if (x instanceof A) { const a = (x as A).a; x = new B(); return a; }      // read before: still an A
  return "no";
}
console.log(byClosure(new A()), nextRound(new A()), before(new A()));

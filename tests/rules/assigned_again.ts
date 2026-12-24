// open: 6:14, 8:1, 11:31, 11:79, 11:80, 16:10, 17:7, 19:40, 19:41, 20:32, 20:33
// What a test said of a variable does not hold of what is assigned to it later.
class P { id = 0; }
class A extends P { a = 1; }
class B extends P { b = 2; }
const take = (x: P): string => x.constructor.name;

function here(p: P): string {
  if (!(p instanceof A)) return "no";
  let q: P = p;
  if (q instanceof A) { const before = take(q); q = new B(); return before + ((q as A).a ?? "none"); }
  return "no";
}
function kept(p: P): string { return p instanceof A ? String(((): number => p.a)()) : "no"; }     // never assigned: holds in the closure
const later: (() => string)[] = [];
for (var i = 0; i < 2; i++) {
  var v: P = i === 0 ? new A() : new B();        // one variable for both rounds
  // the closure runs after the last round, when v is a B
  if (v instanceof A) later.push(() => (v as A).a + "");
  else later.push(() => String((v as B).b));
}
console.log(here(new A()), kept(new A()), kept(new B()), later.map((f) => f()).join());

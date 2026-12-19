// open: 11:29, 11:28, 18:23, 18:22, 19:48, 19:47, 29:43, 29:42
// Every case is asked before a `default` runs, wherever that stands: what one of them assigns is there in it. (18 and 19
// are right and reported: after an assignment in any case nothing is taken for tested in the whole switch.)
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
let out = "";
function around(x: P, n: unknown): void {
  if (!(x instanceof A)) return;
  switch (n) {
    default: out += String((x as A).a); break;          // a B by now
    case (x = new B()): out += "never";
  }
}
function again(x: P): void {
  if (x instanceof A) {
    switch (1 as number) {
      case 1: out += (x as A).a;
      default: if (out === "?") out += String((x as A).a);
      case (x = new B(), 2): break;
    }
  }
}
function inLoop(x: P): void {
  if (!(x instanceof A)) return;
  for (let i = 0; i < 2; i++) {
    switch (i) {
      case 0: x = new B(); break;
      default: out += String("" + String((x as A).a));
    }
  }
}
around(new A(), 0);
again(new A());
inLoop(new A());
console.log(out);

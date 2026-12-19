// open: 16:19, 16:18, 9:55, 9:54, 10:40, 10:39
// The parameter of a parameter property is a variable like any other. Assigning it leaves the property as it is, but a
// place keeps no order: the rules let the property have the later value too (16:19 is right, and reported).
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
class X {
  constructor(readonly p: P) {
    if (p instanceof A) { p = new B(); out += String((p as A).a); }
    const read = (): string => String((p as A).a);
    if (p instanceof A) out += read();
  }
}
let out = "";
const x = new X(new A());
console.log(out, (x.p as A).a);

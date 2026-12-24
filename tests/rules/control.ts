// open: 12:29, 12:30, 24:55, 24:56, 29:52, 29:53, 33:78, 33:79, 34:3
// What reaches a case from the one before, what `||` says, what a catch receives, what `this` is in an arrow.
class P { id = 0; }
class A extends P { kind = "a"; a = "a"; }
class B extends P { kind = "b"; b = "b"; }
type AB = A | B;

function falls(x: AB): string {
  let out = "";
  switch (x.kind) {
    case "a": out += "a";
    case "b": out += String((x as B).b);            // an A falls through to here
  }
  return out;
}
function stops(x: AB): string {
  switch (x.kind) {
    case "a": return String((x as A).a);
    case "b": return String((x as B).b);
  }
  return "";
}
function either(x: P): string {
  if (x instanceof A || x instanceof B) return String((x as B).b);     // one of the two
  return "";
}
function both(x: P): string { return x instanceof P && x instanceof A ? String((x as A).a) : ""; }
function caught(): string {
  try { throw new B(); } catch (e) { return String((e as A).a); }
}
class Holder {
  own = new A();
  constructor(readonly given: P) { const g = given; this.read = () => String((g as A).a) + String((this as Holder).own.a); }
  read: () => string;
}
const h = new Holder(new B());
console.log(falls(new A()), falls(new B()), stops(new A()), stops(new B()), either(new A()), both(new A()), caught(), h.read());

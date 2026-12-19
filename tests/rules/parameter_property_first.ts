// open: 7:54, 7:53
// The field of a parameter property is there, and undefined, before the fields' initializers run: it hides what every
// object has.
class A { a = "a"; }
let out = "";
class C {
  first = this.toString === undefined ? String("" + (this as unknown as A).a) : "";
  constructor(public toString: () => string) { }
}
out += new C(() => "c").first;
console.log(out);

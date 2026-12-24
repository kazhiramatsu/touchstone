// open: 7:3, 7:53, 7:54, 8:15, 15:7
// The field of a parameter property is there, and undefined, before the fields' initializers run: it hides what every
// object has.
class A { a = "a"; }
let out = "";
class C {
  first = this.toString === undefined ? String("" + (this as unknown as A).a) : "";
  constructor(public toString: () => string) { }
}
out += new C(() => "c").first;
// and so it is not given to an accessor of the class above, which has none of it
class B { b = "b"; }
class P { get x(): any { return undefined; } set x(v: any) { out += "never"; } }
class Q extends P { constructor(public override x: any) { super(); } }
const q: A = (new Q(new B()) as any).x;
out += q instanceof B;
console.log(out);

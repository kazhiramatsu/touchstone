// open: 7:47, 7:46
// Before its statement has run an enum is undefined: `E.K` throws, `E?.K` is undefined and equal to a tag that is not there.
class A { kind = 1; a = "a"; }
class B { kind = 2; b = "b"; }
let out = "";
function look(x: any): void {
  if (x.kind === Kind?.A) out += String("" + (x as A).a);
  try { if (x.kind === Kind.B) out += (x as B).b; } catch { out += "-"; }
}
look({});
enum Kind { A = 1, B }
look(new A());
look(new B());
console.log(out);

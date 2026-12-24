// open: 4:18, 8:7, 8:59, 8:105, 8:131, 8:156, 9:30, 9:80, 10:7, 15:13, 15:29, 15:52
// A name that a constant holds is as good as one that is written, and one that nobody knows gives a text, a number and a truth
// value what the library has for them.
class A { a = 1; give(x: any): any { return x; } }
class B { b = 2; call(x: any): any { return x; } }
const give = "give", call = "call", push = "push", zero = "0", one = 1;
const x: any = new A(), xs: any[] = [new A(), (y: any): any => y], o: any = { give: (y: any): any => y, 1: (y: any): any => y };
const b1: A = x[give](new B()), a1: A = x[give](new A()), b2: A = (x.give as any)[call](null, new B()), b3: A = o[give](new B()), b4: A = o[one](new B()), b5: A = xs[one](new B());
const ys: any[] = [new A()], a2: A = ys[zero as any]; xs[push](new B()); const b6: A = xs[2];
const b7: A = ((new B()) as any)[call](new B());
const name = ["to", "String"].join(""), cut = ["sli", "ce"].join(""), all: any[] = ["text", 12, true, 5n, Symbol("s")];
for (const v of all) { const w = v[name](); console.log(typeof w); }
const lone: any = Symbol("s"), said: any = lone[name](); console.log(typeof said);
console.log(all[0][cut](1), (12.5 as any)[["to", "Fixed"].join("")](0));
console.log([a1, a2].every((y) => y instanceof A), [b1, b2, b3, b4, b5, b6, b7].every((y: any) => y instanceof B));

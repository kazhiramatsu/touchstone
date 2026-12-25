// open: 13:7
// `x["k"] = v` says as much of what is read after it as `x.k = v` does.
export {};
class A { readonly tag = "A"; }
class Box { expr: any = undefined; }
const b = new Box(), c = new Box();
b["expr"] = new A();
const x: A = b.expr;
(b as any)["expr"] = new A();
const z: A = b.expr;
c["expr"] = new A();
b["expr"] = (c["expr"] = undefined, new A());
const w: A = c.expr;
console.log(x, z, w);

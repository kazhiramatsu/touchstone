// open: 12:98, 13:117, 19:42
// An enum makes Node use a translation of its own, which takes some names for others (refused/names_in_node.ts). These are
// close to them, and it keeps them apart.
export enum Kind { a, b }
class A { a: string = "a"; }
class B { b: string = "b"; }
const good: any = new A(), item: any = new B(), made: any = item, NaNs: any = good, hasNaN: any = good, late: any = item;
const show = (x: any): void => { console.log(typeof x, x instanceof A); };
// in a module a function of a block is the block's
for (const one of [good]) { show(made() as A); function made(): any { return one; } }
// the clause that uses the name declares it, and a `var` is the function's
function own(k: Kind): any { switch (k) { default: const item: any = good; return item; } } show(own(Kind.b) as A);
function below(k: Kind): any { switch (k) { case Kind.a: late = good; return late; default: var late: any; } } show(below(Kind.a) as A);
// a later parameter, and a later one that is a property used behind its declaration
function later(f: any = () => item, item: any = good): any { return f(); } show(later() as A);
class Later { constructor(f: any = () => item, item: any = good, readonly kept: any = item) { show(f() as A); } } show(new Later().kept as A);
const behind = (f: any = () => far): any => f(); const far: any = good; show(behind() as A);
// names that only begin or end like the library's
show(NaNs as A); show(hasNaN as A); show(item as A);

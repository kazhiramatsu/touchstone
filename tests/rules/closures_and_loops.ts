// open: 7:51, 7:52, 25:46
// Blocks run again, variables written by the functions inside, a tested `this`.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
let out = "";
const see = (p: any): void => { out += p ? String((p as A).a)[0] : "0"; };
// a block's own functions, called from a loop's earlier round; a var read before it is written
for (let i = 0; i < 2; i++) { const x: any = i ? new B() : new A(); if (x instanceof A) { const f = (): any => x; see(f()); } else see(x); }
see(early); var early: any = new B(); see(early);
// nested functions that write the variables around them
function outer(p: any): void { let x = p; function set(y: any): void { x = y; } if (x instanceof A) { set(new B()); see(x); } const g = (): void => { set(new A()); }; g(); see(x); }
outer(new A());
// a tested variable captured by a class
function cls(p: any): any { if (!(p instanceof A)) return undefined; class Inner { v = p; get(): any { return p; } static_: any = (): any => p; } return new Inner(); }
const inner = cls(new A()); see(inner.v); see(inner.get()); see(inner.static_()); cls(new B());
// labels and continue
lab: for (const x of [new A(), new B()] as any[]) { for (const y of [1, 2]) { if (!(x instanceof A)) continue lab; see(x); if (y) break; } see(x); }
// do..while, and a condition that assigns
let d: any = new A(); do { see(d); d = d instanceof A ? new B() : undefined; } while (d);
let w: any = new A(); while ((w = w instanceof A ? new B() : undefined)) see(w);
for (let i: any = new A(), n = 0; n < 2; n++, i = new B()) { if (i instanceof A) see(i); else see(i); }
// a tested `this`
class T extends P { who(): any { if (this instanceof TT) { const f = (): any => this; return f(); } return this; } } class TT extends T { tt = 1; }
see(new T().who()); see(new TT().who()); see(new T().who.call);
console.log(out.length, out);

// open: 8:1, 8:21, 8:48, 9:9, 10:9, 12:9, 13:9, 15:1
// `super[k]` below a function finds what everything has.
const F: any = function (this: any) {}; 
class A { a = 1; }
class B { b = 1; }
const all: any = Object.prototype, k: string = ["abo", "ve"].join(""), own: any = {};
all.above = new B(); all.called = () => new B();
class Q extends F { constructor() { super(); } m(): void {
  const z: A = (super[k as "toString"] as any); console.log(z);
  const y: A = (super["called" as "toString"] as any)(); console.log(y);
} static s(): void {
  const z: A = (super[k as "toString"] as any); console.log(z);
  const y: A = (super["called" as "toString"] as any)(); console.log(y);
} }
new Q().m(); Q.s();

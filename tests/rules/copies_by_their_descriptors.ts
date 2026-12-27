// open: 8:3, 10:7, 10:11, 11:9, 11:16, 12:9, 13:9, 14:78, 16:9, 17:9, 18:9, 19:9, 23:9, 24:9
// `Object.create(above, Object.getOwnPropertyDescriptors(x))` is a copy of x with its accessors. It has one under no other name than x may.
class A { a = 1; }
class B { b = 1; }
class Tree {
  tag: A = new A();
  constructor() { Object.defineProperty(this, "live", { get: () => new B(), enumerable: true, configurable: true }); }
  copy(): Tree { return Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this)); }
}
const c = new Tree().copy(), c1: any = c;
{ const x: A = c.tag; console.log(x); }
{ const x: A = c1.live; console.log(x); }
{ const x: B = c1.live; console.log(x); }
const lit: any = { get dyn(): B { return new B(); }, set dyn(v: any) { const x: A = v; console.log(typeof x); }, n: 1, m(): B { return new B(); } };
const d: any = Object.create({ up: new B() }, Object.getOwnPropertyDescriptors(lit));
{ const x: A = d.dyn; console.log(x); }
{ const x: A = d.n; console.log(x); }
{ const x: A = d.m(); console.log(x); }
{ const x: A = d.up; console.log(x); }
d.dyn = 3;
// what stands under a symbol is copied too
const s = Symbol("s"), from: any = { [s]: new B(), [Symbol.toStringTag]: "from" }, e: any = Object.create({}, Object.getOwnPropertyDescriptors(from));
{ const x: A = e[s]; console.log(x); }
{ const x: string = e[Symbol.toStringTag]; console.log(x); }
// in part: 22:7

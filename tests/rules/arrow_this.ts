// open: 19:7, 19:20, 19:37, 20:30
// An arrow function has the `this` of the function around it, whoever calls it; a function expression its caller's.
class P { id = 0; }
class A extends P {
  a = "a";
  self(): () => A { return () => this; }
  deep(): () => () => A { return () => () => this; }
}
class B extends P {
  b = "b";
  read: () => A;
  constructor(read: () => A) { super(); this.read = read; }
}
const read = new A().self();
const b = new B(read);
console.log(read().a, b.read().a, new A().deep()()().a);      // never a B, never undefined

interface Asks { ask(): P; }
const asks: Asks = { ask: function (this: P) { return this; } } as unknown as Asks;
class C extends P { c = "c"; ask: () => P; constructor() { super(); this.ask = asks.ask; } }
const c: P = new C().ask();
console.log(c.id);

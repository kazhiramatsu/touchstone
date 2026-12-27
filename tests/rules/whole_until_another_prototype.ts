// open: 5:1, 5:11, 6:21, 6:43, 7:20, 8:79, 9:7
// Nobody has written a `prototype` here, and yet the constructor of D calls another `init` the second time: what stands above its own has changed.
class A { n = 1; }
const seen: unknown[] = [];
class B { init(): void {} }
class D extends B { a: A; constructor() { super(); this.init(); this.a = new A(); } }
const d = new D(), a1: A = d.a;
Object.setPrototypeOf(Object.getPrototypeOf(d), { init(this: D): void { const a: A = this.a; seen.push(a); } });
const a2: A = new D().a;
console.log(a1, a2, seen);

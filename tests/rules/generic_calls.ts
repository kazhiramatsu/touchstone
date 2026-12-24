// open: 30:7, 30:14, 31:7, 31:14, 32:7, 33:1, 33:12, 34:7, 34:14, 34:14, 35:25
// Per-call generic T goals: separate calls, generic arrow functions, and class instances stay distinct, while unsound generic instantiations are caught.
class A { a = 1; }
class B { b = "b"; }

function id<T>(x: T): T { return x; }
const id2: <T>(x: T) => T = (x) => x;
function badId<T>(x: T): T { return "oops" as any; }
function wrap<T>(x: T): { value: T } { return { value: x }; }
function badWrap<T>(x: T): { value: T } { return { value: 99 as any }; }

class Box<T> {
  v: T;
  constructor(v: T) { this.v = v; }
  get(): T { return this.v; }
  set(x: T): void { this.v = x; }
}

const a: A = id(new A());
const b: B = id(new B());
const a2: A = id2(new A());
const b2: B = id2(new B());
const w: { value: number } = wrap(42);
const ba = new Box<A>(new A());
const bb = new Box<B>(new B());
const ga: A = ba.get();
const gb: B = bb.get();
console.log(a.a, b.b, a2.a, b2.b, w.value, ga.a, gb.b);

const bad1 = badId<number>(1);
const bad2 = badWrap<string>("ok");
const badBox = new Box<A>(new A());
badBox.set(new B() as any);
const bad3 = badBox.get();
console.log(bad1, bad2, bad3.a);

// A getter is called each time that somebody reads what it gives, by `super` too, and by the library's `toString`.
class A {
  v: number | string = 1;
  get g(): number | string { return this.v; }
  get f(): () => number { return () => 1; }
  get [Symbol.toStringTag](): string { return "t"; }
  get [Symbol.iterator](): () => Iterator<number> { return () => [1][Symbol.iterator](); }
}
class B extends A {
  m(): number { return super.f(); }
  n(): Iterator<number> { return super[Symbol.iterator](); }
  o(): string { return super.toString(); }
}
const b = new B();
if (typeof b.g === "number") { const n: number = b.g; console.log(n); }
console.log(b.m(), b.n().next().value, b.o());
export {};

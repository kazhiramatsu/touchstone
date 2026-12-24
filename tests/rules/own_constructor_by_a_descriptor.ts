// open: 6:66, 10:9, 13:42
class A { a = 1; } class B { b = 2; } class C { c = 3; } class D { d = 4; }
// An object that a literal has made has no `constructor` itself, but for what the program puts there.
const none: any = { k: 1 }, some: any = { constructor: new B() };
for (const k of ["k", "constructor"]) {
  const none_ = Object.getOwnPropertyDescriptor(none, k)?.value, x: A = Object.getOwnPropertyDescriptor(some, k)?.value;
  if (typeof none_ === "function") none_();
  console.log(x);
}
{ const x: C = Object.getOwnPropertyDescriptor({ constructor: new D() }, "constructor")!.value as any; console.log(x); }
{ const none_: any = Object.getOwnPropertyDescriptor({ a: new D() } as any, "constructor"); if (none_ !== undefined) none_.value(); }
// A class's prototype has one from the beginning on.
for (const k of ["constructor"]) { const x: A = new (Object.getOwnPropertyDescriptor(D.prototype, k)!.value)(); console.log(x); }
// in part: 6:17, 6:73, 10:16, 13:54

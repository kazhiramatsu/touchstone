// open: 5:11
// A getter that an instance is given of its own stands where its class has a field: the field's type is asked of it.
class A { a = 1; }
class B { b = 2; }
class C { x: A | undefined = new A(); }

const c = new C();
Object.defineProperty(c, "x", {
  get() { return new B(); },
});
console.log(c.x instanceof A, c.x);

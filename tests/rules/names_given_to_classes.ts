// open: 6:14, 6:34, 10:9
// Node asks a class for its name where it shows an instance, and a getter may stand there.
class A { a = 1; }
class B { b = 2; }
class C {}
function use(x: A) { console.log(x.a); }

Object.defineProperty(C, "name", {
  get() {
    use(new B() as unknown as A);
    return "C";
  },
});
console.log(new C());

// open: 5:14, 5:34, 8:7, 8:25, 13:5, 14:7
// A function of the library's in parentheses, or behind an assertion of its own type, is called as it is without them.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { console.log(x.a); }

let n = 0;
const o: { x: A | B } = {} as { x: A | B };
(Object.defineProperty as typeof Object.defineProperty)(o, "x", {
  get() { return n++ === 0 ? new A() : new B(); },
});

if (o.x instanceof A) {
  use(o.x);
}

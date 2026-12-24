// open: 7:20, 9:31
// The descriptor that an object gives of its accessor makes another object one, under whatever name.
class A { a = 1; }
class B { b = 2; }
let n = 0;
const turn = (): A | B => (n++ % 2 ? new B() : new A()), name = ["x"].join("");
const o: any = {}, other = { get y() { return turn(); } };
Object.defineProperty(o, name, Object.getOwnPropertyDescriptor(other, "y")!);
if (o.x instanceof A) { const x: A = o.x; console.log(x); }

// open: 8:31
// What a getter gives can be another thing each time, and a name that is worked out can be any.
class A { a = 1; }
class B { b = 2; }
let n = 0;
const turn = (): A | B => (n++ % 2 ? new B() : new A()), name = ["x"].join("");
const o: any = { get [name]() { return turn(); } };
if (o.x instanceof A) { const x: A = o.x; console.log(x); }

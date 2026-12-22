// open: 9:31
// What a descriptor takes from another object can be a getter.
class A { a = 1; }
class B { b = 2; }
let n = 0;
const turn = (): A | B => (n++ % 2 ? new B() : new A()), name = ["x"].join("");
const o: any = {}, descriptor = { get: turn };
Object.defineProperty(o, name, { ...descriptor });
if (o.x instanceof A) { const x: A = o.x; console.log(x); }

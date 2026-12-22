// open: 9:31
// Several descriptors at once need not be written out where the properties are defined either.
class A { a = 1; }
class B { b = 2; }
let n = 0;
const turn = (): A | B => (n++ % 2 ? new B() : new A()), name = ["x"].join("");
const o: any = {}, descriptors = { [name]: { get: turn } };
Object.defineProperties(o, descriptors);
if (o.x instanceof A) { const x: A = o.x; console.log(x); }

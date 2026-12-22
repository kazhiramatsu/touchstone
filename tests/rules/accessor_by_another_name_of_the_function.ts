// open: 9:31
// Who defines a property may do it by a function that has another name here.
class A { a = 1; }
class B { b = 2; }
let n = 0;
const turn = (): A | B => (n++ % 2 ? new B() : new A()), name = ["x"].join("");
const o: any = {}, define = Object.defineProperty;
define(o, name, { get: turn });
if (o.x instanceof A) { const x: A = o.x; console.log(x); }

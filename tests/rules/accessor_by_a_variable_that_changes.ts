// open: 10:31
// The name of an accessor is what the variable holds then, and not what it began with.
class A { a = 1; }
class B { b = 2; }
let n = 0;
const turn = (): A | B => (n++ % 2 ? new B() : new A()), name = ["x"].join("");
let key: string | symbol = Symbol();
key = name;
const o: any = { get [key]() { return turn(); } };
if (o.x instanceof A) { const x: A = o.x; console.log(x); }

// open: 9:7
// Here only an object has an accessor for `[Symbol.toStringTag]`, and one that a definition has given it.
class A { a = 1; }
class B { b = 2; }
let got: any = new A();
const o: any = {};
Object.defineProperty(o, Symbol.toStringTag, { get: () => { got = new B(); return "o"; } });
console.log(`${o}`);
const x: A = got;
console.log(x);

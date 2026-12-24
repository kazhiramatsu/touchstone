// open: 7:26, 9:7
// Nobody knows under which name the object has its accessor: it may be the one that the library's `toString` asks for.
class A { a = 1; }
class B { b = 2; }
let got: any = new A();
const symbols: symbol[] = [Symbol.iterator, Symbol.toStringTag], o: any = {};
Object.defineProperty(o, symbols[1]!, { get: () => { got = new B(); return "o"; } });
console.log(`${o}`);
const x: A = got;
console.log(x);

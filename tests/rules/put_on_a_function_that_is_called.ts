// open: 3:11, 4:11, 7:7
// (`Object.freeze.call(o, a)` finds a `call` there that the program has put on it)
class A { a = 1; }
class B { b = 2; }
const freeze: any = new Function("return Object.freeze")();
freeze.call = (): any => new B();
const x: A = Object.freeze.call(null, new A()) as any;
console.log((x as any).b);

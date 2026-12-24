// open: 4:11, 5:65
// Who listens to "newListener" is given the other listener, with all that it has.
class A { a = 1; }
class B { b = 2; }
process.on("newListener", (_name: any, f: any): void => { const x: A = f.k; console.log(x); });
const one: any = (): void => { }; one.k = new B();
process.on("exit", one);

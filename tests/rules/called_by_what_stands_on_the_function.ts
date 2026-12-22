// open: 7:9, 8:9, 11:9, 13:9, 15:9
// A function has `call`, `apply` and `bind` from the library until something stands there that the program has put.
class A { a = 1; }
class B { b = 2; }
const f: any = (x: any): any => x, g: any = (x: any): any => x;
f.call = (x: any): any => [x, new A()][1];
{ const x: B = f.call(new B()); console.log(x); }
{ const x: B = g.call(undefined, new B()); console.log(x); }
f.apply = function (this: any): any { return this.k; };
f.k = new A();
{ const x: B = f.apply(undefined, [new B()]); console.log(x); }
f.bind = (): any => (): any => new A();
{ const x: B = f.bind()(); console.log(x); }
Object.defineProperty(g, "call", { value: (): any => new A() });
{ const x: B = g.call(undefined, new B()); console.log(x); }

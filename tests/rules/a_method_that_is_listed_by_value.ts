// open: 7:102
// A method that the program has made one of those that are listed goes away where the function makes undefined of it.
class A { a = 1; } class B { b = 1; }
class C { m(): any { return new B(); } }
class D extends C { m(): any { return new A(); } }
const p: any = D.prototype; const define = Object.defineProperty; define(p, "m", { enumerable: true });
JSON.parse('{"a":1,"b":2}', function (k, v) { if (k === "a") this.b = p; return undefined; }); const x: A = new D().m(); console.log(x instanceof A);

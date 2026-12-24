// open: 4:13, 4:81, 6:32, 8:38, 10:39
// Whoever asks only how many symbols something has gets hold of none of them. A proxy's function runs all the same.
class A { a = 1; } class B { b = 2; } class C { c = 3; }
console.log(Object.getOwnPropertySymbols(Map.prototype).length, Reflect.ownKeys(/a/).length > 0);
const o = { p: new A() as A | B };
const p: any = new Proxy({}, { ownKeys(): string[] { o.p = new B(); return []; } });
if (o.p instanceof A) {
  Reflect.ownKeys(p).length; { const x: A = o.p; console.log(x); }
}
{ const of: any = { c: new C() }, n = Object.getOwnPropertySymbols(of).length, x: C = of.c; console.log(n, x); }
// in part: 4:42

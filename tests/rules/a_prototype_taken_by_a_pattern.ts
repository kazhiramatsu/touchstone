// open: 8:9, 9:9
// (nothing else here says that a function's `prototype` is asked for: src/lower.ts, `makers`)
class A { a = 1; }
class B { b = 2; }
function F(): void { }
const { prototype }: any = F;
prototype.k = new A();
{ const x: A = prototype.k; console.log(x); }
{ const x: B = prototype.k; console.log(x); }

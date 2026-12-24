// open: 8:9, 9:9
// (nothing else here says that a function's `prototype` is asked for: src/lower.ts, `makers`)
class A { a = 1; }
class B { b = 2; }
function F(): void { }
const its: any = Reflect.get(F, "prototype");
its.k = new A();
{ const x: A = Reflect.get(F, "prototype").k; console.log(x); }
{ const x: B = Reflect.get(F, "prototype").k; console.log(x); }

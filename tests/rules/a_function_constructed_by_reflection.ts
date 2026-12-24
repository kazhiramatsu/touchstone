// open: 6:9, 7:9
// (nothing here but `Reflect.construct` says that functions make objects)
class A { a = 1; }
class B { b = 2; }
function F(this: any, x: any) { this.k = x; }
{ const x: A = Reflect.construct(F, [new A()]).k; console.log(x); }
{ const x: B = Reflect.construct(F, [new A()]).k; console.log(x); }

// open: 3:11, 4:11, 5:11, 5:44, 8:7
// `Reflect.set` with a receiver gives that a property of its own, and passes by the accessor that its class has.
class A { a = 1; }
class B { b = 2; }
class R { get k(): any { return new A(); } set k(_v: any) { } }
const r: any = new R();
Reflect.set({}, "k", new B(), r);
const x: A = r.k; console.log(x);
console.log(Reflect.set({}, "k", new B(), 1 as any));

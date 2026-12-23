// open: 5:17, 5:57, 6:14, 6:55, 7:14, 7:58, 8:17, 8:69, 9:15, 9:54, 10:23, 10:77, 14:36, 16:30, 18:40, 20:46, 22:42, 27:40
// What code from outside makes with `new` may be of a class of its own below the program's. In the constructor `new.target`,
// `constructor` and what the object inherits from are of that class then, though nothing of the kind stands in the program.
class A { a = 1; }
class There { m(x: A): void { console.log("new.target", x.a); } }
class By { m(x: A): void { console.log("constructor", x.a); } }
class Up { m(x: A): void { console.log("getPrototypeOf", x.a); } }
class Above { m(x: A): void { console.log("Reflect.getPrototypeOf", x.a); } }
class Its { m(x: A): void { console.log("__proto__", x.a); } }
class OfAFunction { m(x: A): void { console.log("new.target of a function", x.a); } }
class C {
  constructor() {
    const there: any = new.target;
    if (there !== C) new There().m(there);
    const by: any = this.constructor;
    if (by !== C) new By().m(by);
    const up: any = Object.getPrototypeOf(this);
    if (up !== C.prototype) new Up().m(up);
    const above: any = Reflect.getPrototypeOf(this);
    if (above !== C.prototype) new Above().m(above);
    const its: any = (this as any).__proto__;
    if (its !== C.prototype) new Its().m(its);
  }
}
function F(this: any): void {
  const there: any = new.target;
  if (there !== F) new OfAFunction().m(there);
}
const below: any = new Function("C", "F", "class D extends C { } new D(); class E extends F { } new E();");
below(C, F);

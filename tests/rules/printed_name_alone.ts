// open: 7:7, 9:7
// A static `name` is asked for where a class is shown, also where that is all that the program has of such things.
class A { a: string = "a"; }
class B { b: string = "b"; }
const o: any = { x: new A(), y: new A() };
class C { static get name(): any { o.x = new B(); return "C"; } } console.log("", new C());
const x: A = o.x; void x;
class D { static name: any = { toString(): any { o.y = new B(); return "D"; } }; } console.log("", new D());
const y: A = o.y; void y;
console.log("", x instanceof A);

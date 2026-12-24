// open: 15:7, 16:7, 17:7, 18:7, 19:7, 20:7, 137:5, 145:5
// What Node prints it shows with the name of each object's class and of each class in it: a static `name` is the program's
// own, and so is the size that a class gives a `Set` by an accessor, and what an accessor gives of an element.
class A { a: string = "a"; }
class B { b: string = "b"; }
const o: any = { c: new A(), d: new A(), e: new A(), f: new A(), g: new A(), h: new A(), i: new A() }, b: any = new B();
class C { static get name(): any { o.c = b; return "C"; } }
class D { static override_: any = 1; static name: any = { toString(): any { o.d = b; return "D"; } }; }
class E extends D { static get name(): any { o.e = b; return "E"; } }
class F extends Set<number> { get size(): any { o.f = b; return 1; } }
class G extends Map<number, any> { [Symbol.iterator](): any { return [{ get 0(): any { o.g = b; return 1; }, 1: 2 }].values(); } }
class H { static get name(): any { o.h = b; return "H"; } }
class I { static get name(): any { o.i = b; return "I"; } }
console.log("", new C(), [D]); console.log({ of: E }); console.log(new F([1]), new G([[1, 2]])); try { throw new H(); } catch { } const never: any = new I();
const c: A = o.c; void c;
const d: A = o.d; void d;
const e: A = o.e; void e;
const f: A = o.f; void f;
const g: A = o.g; void g;
const h: A = o.h; void h;
const i: A = o.i; void i; void never;
console.log("", Object.keys(o).length);

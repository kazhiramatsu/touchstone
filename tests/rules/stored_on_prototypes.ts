// open: 8:14, 11:1, 11:17, 11:41, 12:5, 13:5, 15:23, 16:5, 19:5, 20:23, 23:23, 25:5, 28:5
// What a program stores on a class's prototype or defines there, every instance of the class finds, and every instance of a
// class below it, where the instance has nothing of its own under the name: a method put in another's place, a getter, a
// field, a setter, `in`, and the prototype's `constructor`.
class A { kind = "a"; m(): A { return this; } }
class B { b = 1; }
class Sub extends A { s = 2; }
function use(x: A): void { console.log(x instanceof A, x); }

const a = new A(), sub = new Sub();
A.prototype.m = function (): A { return new B() as unknown as A; };
use(a.m());
use(sub.m());

Object.defineProperty(A.prototype, "got", { get(): unknown { return new B(); }, configurable: true });
use((a as any).got as A);

(A.prototype as any).extra = new B();
use((sub as any).extra as A);
if ("extra" in a) use((a as any).extra as A);

let kept: unknown = undefined;
Object.defineProperty(A.prototype, "put", { set(v: unknown) { kept = v; }, configurable: true });
(a as any).put = new B();
use(kept as A);

(A.prototype as any).constructor = B;
use(new ((a as any).constructor)() as A);

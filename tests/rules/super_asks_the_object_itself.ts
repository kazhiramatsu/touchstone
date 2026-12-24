// open: 5:57, 6:14
// `super.hasOwnProperty(k)` finds the library's function, which asks the object itself: a program can put another above it.
class B { b = 1; }
class A { a = 1; }
class D extends A { d = 1; has(k: string): any { return super.hasOwnProperty(k); } is(k: string): any { return super.propertyIsEnumerable(k); } }
function use(x: A): void { console.log(x instanceof A, x); }
const x = new D();
console.log(x.has("a"), x.has("has"), x.is("d"));
if (x.has("d")) use(x);
(A.prototype as any).hasOwnProperty = function (this: any, k: string): any { return k === "a" ? new B() : this; };
use(x.has("a"));

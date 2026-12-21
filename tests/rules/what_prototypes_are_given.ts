// open: 9:14, 14:23, 17:44, 18:5, 21:46
// What a prototype is given an instance finds only where it has nothing of its own, and only of its own class's chain: a field
// that the instance is born with hides the prototype's, and a getter on a class below is not the instance's. A name that is
// worked out finds it too, and so does a read that the text puts before the store, in a loop.
class A { own: A0 = new A0(); }
class A0 { a0 = 0; }
class B { b = 1; }
class Sub extends A { s = 2; }
function use(x: A0): void { console.log(x instanceof A0, x); }

const a = new A();
(A.prototype as any).own = new B();
use(a.own);
Object.defineProperty(Sub.prototype, "lower", { get(): unknown { return new B(); }, configurable: true });
console.log((a as any).lower === undefined);
(A.prototype as any).listed = new B();
for (const k in a) if (k === "listed") use((a as any)[k] as A0);
use((A.prototype as any).listed as A0);
class C { c = 3; }
const c = new C();
for (let i = 0; i < 2; i++) if (i === 1) use((c as any).late as A0); else (C.prototype as any).late = new B();

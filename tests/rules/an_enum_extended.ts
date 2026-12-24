// open: 11:7
// An enum is an object, not a class: extending it throws, and its body still runs when extended by its bare name.
class A { a = 1; }
class B { b = 2; }
let leaked: any = new A();
function side(): number { leaked = new B(); return 0; }
enum E { X = side() }
try { class C extends (E as any) { } new C(); } catch { }
enum F { Y } // (by its bare name TypeScript takes it for a type at first)
try { class D extends F { } new D(); } catch { }
const x: A = leaked; console.log(x instanceof A);

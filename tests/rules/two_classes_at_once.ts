// open: 9:48, 10:16, 10:44, 13:28, 13:56, 14:34, 14:83
// `A & B` asks for an instance of both: of a class that extends both, where there is one, and else of nothing.
class P { id = 0; }
class A extends P { a = "a"; }
class B { b = "b"; }
class C extends A { c = "c"; }
const isB = (_x: unknown): _x is B => true;
const isC = (x: unknown): x is C => x instanceof C;
const both = (x: A): string => isB(x) ? String(x.b) : "";      // no class is an A and a B
const lower = (x: P & A): string => String(x.a);               // an A is both
const guarded = (x: A): string => x instanceof C ? x.c : "";
void isC;
const some = <T extends A>(x: T & P): string => String(x.a);
console.log(both(new A()), lower(new P() as unknown as A), guarded(new C()), some(new P() as unknown as C));

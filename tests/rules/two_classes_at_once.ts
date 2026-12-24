// open: 11:48, 12:16, 12:44, 15:28, 15:56, 16:7, 16:32, 19:34, 19:83, 19:83
// `A & B` asks for an instance of both: of a class that extends both, where there is one, and else of nothing.
class P { id = 0; }
class A extends P { a = "a"; }
class B { b = "b"; }
class C extends A { c = "c"; }
class I { i = "i"; }
class M extends A implements I { i = "m"; } class N implements I { i = "n"; }      // which makes them no I
const isB = (_x: unknown): _x is B => true;
const isC = (x: unknown): x is C => x instanceof C;
const both = (x: A): string => isB(x) ? String(x.b) : "";      // no class is an A and a B
const lower = (x: P & A): string => String(x.a);               // an A is both
const guarded = (x: A): string => x instanceof C ? x.c : "";
void isC;
const some = <T extends A>(x: T & P): string => String(x.a);
void (new M() as A & I); void (new N() as N & I); void (new C() as A & P);
// one of two for the one part, and a class below one of them for the other
const either = <T extends A | B>(x: { v: T & C }): string => { const v = x.v; return typeof v; }; void either({ v: new C() });
console.log(both(new A()), lower(new P() as unknown as A), guarded(new C()), some(new P() as unknown as C));

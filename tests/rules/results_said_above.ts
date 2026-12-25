// open: 13:28, 13:94, 14:41, 16:23, 17:126, 19:57, 20:121, 21:43
// What a method gives is asked for what the class and the interfaces above it say of it, where it says nothing itself. (What
// it does say is what is asked, be it `any`: TypeScript has held it against them.)
class A { v: number = 1; }
class B { v: number = 2; }
class C extends A { w: number = 3; }
class Base<T> { m(): A { return new A(); } n(): T { return undefined as any; } o(): A | string { return "o"; } p(): A { return new A(); } q(): A { return new A(); } [Symbol.iterator](): any { return [1].values(); } }
abstract class Above { abstract m(): A; other(): any { return 1; } }
interface Two { m(): A; n?(): C }
interface Three { m(): B }
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
class D1 extends Base<A> { override m() { return new B(); } override n() { return new A(); } override o() { return new B() as any; } override p(): any { return new B(); } }
class D2 extends Above implements Two { m() { return new B() as any; } override other() { return new B(); } also() { return new B(); } }
class D3 extends Base<C> { override m() { return new C(); } override n() { return new C(); } }
class D4 extends D1 { override m() { return new B(); } override p() { return new B(); } }
class D5 extends Base<A> { override n() { return new A(); } override n2 = 1; n3() { return 1; } } class D6 extends Base<C> { override n() { return new A() as any; } }
for (const d of [new D1(), new D2(), new D3(), new D4(), new D5(), new D6()] as any[]) { see(d.m()); see(d.n?.()); see(d.o?.()); see(d.p?.()); }
const make = (): any => { class Local extends Base<A> { override m() { return new B(); } } return new Local(); }; see(make().m());
class Both { m(): A | B { return new A(); } } interface Either { m(): B | A } class D8 extends Both implements Either { m() { return {} as any; } } see(new D8().m());
class D7 extends Above implements Three { m() { return new A() as any; } } see(new D7().m());
class D9 implements I9 { m(x: any) { return x; } } interface I9 extends D9 { n?(): void } new D9().m(1);
console.log("", out);

/* told:
the program: 75 goals, 53 proved, 14 never reached, 8 open from 8 causes

  13:28  the result of `D1.m` has to be A
      it can be B
        made 13:50

  13:94  the result of `D1.o` has to be string | A
      it can be B
        made 13:116

  14:41  the result of `D2.m` has to be A
      it can be B
        made 14:54

  16:23  the result of `D4.m` has to be B & A
      it can be B
        made 16:45

  17:126  the result of `D6.n` has to be C
      it can be A
        made 17:148

  19:57  the result of `Local.m` has to be A
      it can be B
        made 19:79

  20:121  the result of `D8.m` has to be A | B
      it can be the object made at 20:134
        made 20:134

  21:43  the result of `D7.m` has to be B & A
      it can be A
        made 21:56
*/

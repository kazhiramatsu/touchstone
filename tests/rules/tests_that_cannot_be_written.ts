// open: 16:2, 26:9, 26:13, 27:22, 37:13, 37:17, 38:30, 53:14, 53:30, 61:17, 66:34, 68:124, 77:3, 77:14, 79:1, 79:46, 79:47, 80:19, 81:13, 89:3
// tested: 16:2, 26:13, 37:17, 61:17, 66:34, 68:124, 77:14, 79:47, 89:3; open: 81:13; without: 16:2, 26:13, 37:17, 61:17, 66:34, 68:124, 77:14, 79:47, 89:3
// Where no test can be written down for a cast (--write): what is stored through it, a class that each call makes
// again or that stands in a case, a class whose name is given something else, one whose name another class has, one that
// runs code as it is made, and the target of a pattern with a default.
{
class A1 { a = 1; }
class B1 { a = 2; b = 3; }

class Box1 {
  kept: unknown;
  get p(): any { return undefined; }
  set p(v: any) { this.kept = v; }
}
const box = new Box1();
(box.p as A1) ||= new B1();
console.log(box.kept instanceof A1, box.kept instanceof B1);
}
{
class B2 { b = 2; }
let saved1: unknown;
function f(n: number) {
  class A2 { a = 1; }
  if (n === 0) { saved1 = new A2(); return; }
  if (n === 1) { saved1 = new B2(); return; }
  const x = saved1 as A2;
  console.log("fn:", x.a);
}
f(0);
f(2);
if (Math.random() < 0) f(1);

let saved2: unknown = new B2();
function g(k: number) {
  switch (k) {
    case 1: {
      const x = saved2 as C2;
      console.log("switch:", x?.c);
      break;
    }
    case 2:
      class C2 { c = 1; }
      saved2 = new C2();
      break;
  }
}
g(2);
g(1);
}
{
class A3 { a = 1; }
class B3 { b = 2; }
function use(x: A3) { return x.a; }

function pick(flag: boolean): unknown {
  return flag ? new A3() : new B3();
}

const orig = pick([true, false][Math.random() < 0 ? 1 : 0]!);
(A3 as unknown) = 0;
console.log(use(orig as A3));
}
{
class In { i = 1; }
const k: number = Math.random() < 0 ? 3 : 1, held: any = k === 3 ? new In() : undefined;
switch (k) { case 1: console.log(held as Late); break; case 2: class Late { late = 1; } console.log(new Late()); }
}
{ class Dup { d = 1; } class NotDup { n = 1; } const held: any = Math.random() < 0 ? new NotDup() : undefined; console.log(held as Dup, new Dup()); }
{ class Dup { d = 2; } console.log(new Dup()); }
{
// (as a class is made, its name is not there yet: `C5` while its static field asks for an Inner5, and `D6` while its static
// field calls what asks for one)
class B5 { b = 2; }
function pick5(x: unknown, flag: boolean): unknown { return flag ? x : new B5(); }
const C5 = class Inner5 {
  a = 1;
  static v = pick5(new Inner5(), Math.random() >= 0) as Inner5;
};
function check6(x: unknown): number { return (x as D6).d; }
class D6 { d = 1; static v = check6(Math.random() < 0 ? new B5() : new D6()); }
console.log(C5.v.a, D6.v);
}
{
// (in a pattern `=` gives a default: what is stored is the element)
class A7 { a = 1; }
class B7 { b = 2; }
const box7: { v: A7 | B7 } = { v: new A7() };
const xs7: (A7 | B7)[] = [new B7()];
[(box7.v as A7) = new A7()] = xs7;
console.log(box7.v instanceof A7);
}

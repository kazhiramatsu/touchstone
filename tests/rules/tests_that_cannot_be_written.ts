// open: 15:2, 25:9, 25:13, 26:22, 36:13, 36:17, 37:30, 52:14, 52:30, 60:17, 65:34, 67:119
// tested: 15:2, 25:13, 36:17, 60:17, 65:34, 67:119; without: 15:2, 25:13, 36:17, 60:17, 65:34, 67:119
// Where no test can be written down for a cast (--write): what is stored through it, a class that each call makes
// again or that stands in a case, a class whose name is given something else, and one whose name another class has.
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

const orig = pick(true);
(A3 as unknown) = 0;
console.log(use(orig as A3));
}
{
class In { i = 1; }
const k: number = [1][0]!, held: any = k === 3 ? new In() : undefined;
switch (k) { case 1: console.log(held as Late); break; case 2: class Late { late = 1; } console.log(new Late()); }
}
{ class Dup { d = 1; } class NotDup { n = 1; } const held: any = [1][0] === 2 ? new NotDup() : undefined; console.log(held as Dup, new Dup()); }
{ class Dup { d = 2; } console.log(new Dup()); }

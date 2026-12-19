// no rule: 3:13, 4:13, 7:51, 8:51, 9:12, 10:12, 14:13
// TypeScript keeps the first, or keeps the two apart; JavaScript has one, and the later declaration has it.
enum Kind { X = 1, Y = 2 }
enum Kind { X = 2, Z = 3 }
class A { a = "a"; }
class B { b = "b"; }
class Maker { make(): A { return new A(); } /**/  make(): A { return new B() as unknown as A; } }
class Two { constructor(x: A) { void x.a; } /**/  constructor(x: any) { void x; } }
function f(h: unknown): string {
  function h(): number { return 1; }
  return typeof h;
}
console.log(typeof new Maker().make(), f(1));
console.log(Kind.X);

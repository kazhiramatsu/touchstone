// A `switch` asks for what stands in it once, also where it stands in parentheses. It is not asked for again behind a case that has
// given the variable another object.
class A {
  get kind(): any { seen = this; return 1; }
}
class B extends A { b = 1; }
class C extends A { c = 1; }
let seen: any = new C();
function f(p: any): void { if (typeof p !== "object") switch ((p.kind)) { case (p = new B(), "a"): case "b": } }
f("a text");
const s: C = seen;
console.log(s.c);
export {};

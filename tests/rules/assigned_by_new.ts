// open: 9:55, 9:54, 14:92, 14:91
// A field's initializer runs at every `new`, wherever the class stands.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
function f(p: P): string {
  let x = p;
  class Changes { f = (x = new B()); }
  if (x instanceof A) { new Changes(); return String((x as A).a); }
  return "";
}
function g(p: P): string {
  let x = p;
  if (x instanceof A) { class Changes { f = (x = new B()); } new Changes(); return String((x as A).a); }
  return "";
}
console.log(f(new A()), g(new A()));

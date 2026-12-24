// open: 9:59, 9:60, 14:12, 16:17, 16:18, 22:53, 22:54, 26:97, 26:98, 30:54, 30:55, 32:47, 32:48, 32:81, 32:82, 37:73, 37:74
// A tested variable is assigned on the way: in an expression, by a loop, a closure, a default value, another clause. (32:48 and 32:82 are right and reported: that the assignment does not happen is not seen.)
class P { id = 0; next: P | undefined; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
let out = "";
// assigned in a nested expression of the region, read after
function f(x: P): void {
  const ignore = x instanceof A ? [x, x = new B(), String((x as A).a)] : [];
  out += ignore.length;
}
f(new A());
// the loop's update
function g(x: P): void {
  for (; x instanceof A; x = x.next!) out += (x as A).a;
  out += String((x as A)?.a);
}
const a = new A(); a.next = new B(); g(a);
// a closure made before the test, called after, that assigns
function h(x: P): void {
  const set = (y: P): void => { x = y; };
  if (x instanceof A) { set(new B()); out += String((x as A).a); }
}
h(new A());
// a default value that assigns another parameter
function k(x: P, y = (x = new B())): void { if (x instanceof A) out += "no"; else out += String((x as A).a) + y.b; }
k(new A());
// compound assignments
function m(x: any): void {
  if (x instanceof A) { x &&= new B(); out += String((x as A).a); }
  let z: any = new A();
  if (z instanceof A) { z ??= new B(); out += (z as A).a; z ||= new B(); out += (z as A).a; }
}
m(new A());
// switch: assigned in one clause, read in the next
function n(x: any): void {
  switch (x.kind) { case undefined: x = new B(); default: out += String((x as A).a); }
}
n(new A());
console.log(out);

// open: 14:25, 14:26, 20:16, 20:98, 20:99, 26:11, 28:19, 28:20, 28:45, 28:46, 34:1, 36:31, 38:10, 38:11
// What was tested of a variable from outside the function is gone when the function may run again in between. (26:11 is
// right and reported, since nobody looks at what runs in between; 38:11 too, since a variable holds all it ever held.)
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
let out = "";
const no: P = new B();
let x: P = new A();
function itself(write: boolean): void {
  if (write) { x = no; return; }
  if (x instanceof A) {
    itself(true);
    out += String("" + ((x as A).a));
  }
}
itself(false);
// the same without a call: `new` runs the initializer that it stands in
let z: P = new A(), once = true;
class Nested { value = once ? (once = false, z instanceof A && (new Nested(), String("" + String((z as A).a)))) : (z = no); }
out += String(new Nested().value);
let w: P = new A();
let depth = 0;
function one(): void {
  if (w instanceof A) {
    const before = w;
    other();
    out += String((before as A).a) + String((w as A).a);
    w = no;
  }
}
function other(): void { if (depth++ < 1) one(); }
one();
function own(p: P, n: number): string {
  let q = p;                                            // another variable in every call
  if (q instanceof A) { const r = n > 0 ? own(no, n - 1) : ""; return (q as A).a + r; }
  q = new B();
  return (q as B).b;
}
console.log(out, own(new A(), 1));

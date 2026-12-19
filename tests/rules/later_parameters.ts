// open: 8:18, 8:17, 8:43, 8:42, 12:50, 12:49
// A function in a parameter's default value may use a parameter that comes after it.
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
let out = "";
function read(get = (): P => later, later: P = new B()): void {
  out += String((get() as A).a) + String((later as A).a);
}
read();
function write(set = (): P => (later ??= new B()), later?: P): void {
  out += String(((set() as P) as B).b) + String((later as A)?.a);
}
write();
function right(get = (): P => later, later: P = new A()): void { out += (get() as A).a; }
right();
console.log(out);

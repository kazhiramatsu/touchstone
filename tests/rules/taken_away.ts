// open: 8:1, 10:71, 10:72, 11:12, 11:13, 13:27, 13:28, 22:24, 23:26, 24:16, 26:27, 26:46, 27:7, 28:15, 28:16, 28:16
// Labels and finally, a class made anew by every call, methods taken to another object, an arrow that keeps its `this`. (11:13 is right and reported: what a test in a `try` found is forgotten after it.)
class P { id = 0; }
class A extends P { a = "a"; }
class B extends P { b = "b"; }
let out = "";
// try / finally / labels
function f(x: P): string {
  out: {
    try { if (!(x instanceof A)) break out; } finally { out += String((x as A).a); }
    return (x as A).a;
  }
  return "left " + String((x as A).a);
}
f(new A()); f(new B());
// a class made per call, and its instances from another call
function make(): { C: new () => object; is: (x: unknown) => boolean } { class C { c = "c"; } return { C, is: (x) => x instanceof C }; }
const one = make(), two = make();
const c1 = new one.C();
out += one.is(c1) + "," + two.is(c1);
// `this` in a field's arrow, called with another this
class H { v = new A(); get = (): P => this.v; }
const h = new H(); const o = { v: new B(), get: h.get };
out += String((o.get() as A).a);
// methods taken off and put on another object
class M { v: P = new A(); read(): P { return this.v; } }
const taken = { v: new B() as P, read: new M().read };
out += String((taken.read() as A).a);
console.log(out);
// in part: 17:1, 18:7, 18:21, 19:16, 20:8, 20:27

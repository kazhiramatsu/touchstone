// open: 7:14, 7:29, 11:33, 18:33, 25:33
// What the library throws may be what nobody catches, which is shown, and what shows it may ask its cause for more: a
// promise that `Promise.reject` makes, one that its executor rejects, and what a generator's `throw` hands on. Nothing here
// is thrown by the program itself; here each is caught, so that the program runs to its end.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { return x.a; }
class Trap {
  get href() {
    const b: unknown = new B();
    console.log("reached:", use(b as A));
    return "http://a";
  }
}
class Snare {
  get href() {
    const b: unknown = new B();
    console.log("reached:", use(b as A));
    return "http://b";
  }
}
class Pit {
  get href() {
    const b: unknown = new B();
    console.log("reached:", use(b as A));
    return "http://c";
  }
}
Promise.reject(new Error("m", { cause: new Trap() })).catch(() => console.log("caught"));
new Promise((_, reject) => reject(new Error("m", { cause: new Snare() }))).catch(() => console.log("caught"));
function* g() { yield 1; }
const it = g();
it.next();
try { it.throw(new Error("m", { cause: new Pit() })); } catch { console.log("caught"); }
// in part: 33:1, 34:7

// open: 9:3, 10:3, 11:3, 13:14, 14:14, 16:56, 16:75, 17:52, 17:75, 18:56, 22:11, 23:15, 24:7, 24:11, 25:5, 25:28, 25:28
// A class's prototype has the class's accessors too, and runs them for itself: a getter and a setter that change a property
// between a test of it and the next read, and a getter that gives another thing each time. One that changes nothing leaves
// what the test has said.
class A { a = 1; }
class B { b = 1; }
const box: { v: A | B } = { v: new A() };
class C {
  get k(): number { box.v = new B(); return 1; }
  set s(_x: number) { box.v = new B(); }
  get calm(): number { return 1; }
}
function use(x: A): void { console.log(x instanceof A, x); }
function too(x: A): void { console.log(x instanceof A, x); }
function still(x: A): void { console.log(x instanceof A, x); }
function read(): void { if (box.v instanceof A) { void C.prototype.k; use(box.v as A); } }
function store(): void { if (box.v instanceof A) { C.prototype.s = 1; too(box.v as A); } }
function calm(): void { if (box.v instanceof A) { void C.prototype.calm; still(box.v as A); } }
read(); box.v = new A(); store(); box.v = new A(); calm();

let n = 0;
class T { get v(): A | B { return n++ % 2 === 0 ? new A() : new B(); } }
function last(x: A | undefined): void { console.log(x instanceof A, x); }
const p = Object.getPrototypeOf(new T()) as T;
if (p.v instanceof A) last(p.v as A | undefined);

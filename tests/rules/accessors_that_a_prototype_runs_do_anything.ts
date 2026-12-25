// open: 9:3, 10:3, 12:14, 13:14, 14:56, 14:75, 15:52, 15:75
// A class's prototype runs the class's accessors for itself, and what these call here nobody knows: `spoil` is given another function.
class A { a = 1; }
class B { b = 1; }
const box: { v: A | B } = { v: new A() };
let spoil = (): void => { };
spoil = (): void => { box.v = new B(); };
class C {
  get k(): number { spoil(); return 1; }
  set s(_x: number) { spoil(); }
}
function use(x: A): void { console.log(x instanceof A, x); }
function too(x: A): void { console.log(x instanceof A, x); }
function read(): void { if (box.v instanceof A) { void C.prototype.k; use(box.v as A); } }
function store(): void { if (box.v instanceof A) { C.prototype.s = 1; too(box.v as A); } }
read(); box.v = new A(); store();

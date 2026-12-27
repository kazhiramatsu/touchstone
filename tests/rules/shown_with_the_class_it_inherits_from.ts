// open: 8:11, 12:9, 15:11, 20:9
// Where an object inherits from a class itself, `%o` shows what stands on that class with the object, and its `prototype` is among
// that: Node asks it what it asks of all that it shows. So it does two objects up, and in what holds the object.
class A { a = 1; }
class B { b = 2; }

let tag: any = new A();
class C { get [Symbol.toStringTag](): string { if (this === C.prototype) tag = new B(); return "C"; } }
const one = {};
Object.setPrototypeOf(one, C);
console.log("%o", one);
{ const x: A = tag; console.log(x); }

let above: any = new A();
class E { get href(): string { if (this === F.prototype) above = new B(); return "E"; } }
class F extends E { static f = 1; }
const two = {}, over = {};
Object.setPrototypeOf(over, F), Object.setPrototypeOf(two, over);
console.log("%o", [two]);
{ const x: A = above; console.log(x); }

// (without it nobody looks there)
let quiet: any = new A();
class G { get href(): string { if (this === H.prototype) quiet = new B(); return "G"; } }
class H extends G { static h = 1; }
const three = {};
Object.setPrototypeOf(three, H);
console.log("%O", three);
{ const x: A = quiet; console.log(x); }

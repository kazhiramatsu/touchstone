// open: 12:7, 12:25, 12:46
// Node shows a coder of text as another object, which holds what the coder says of itself, and asks the coder's class whether
// that is an instance of it.
class A { a = 1; }
class B { b = 2; }
let asked: any;
class Coder extends TextEncoder {
  static [Symbol.hasInstance](v: any): boolean { asked = v; return false; }
  get encoding(): any { return new B(); }
}
console.log(new Coder());
const x: Coder = asked, y: A = Object.values(asked)[0] as any;
console.log(typeof x, y);

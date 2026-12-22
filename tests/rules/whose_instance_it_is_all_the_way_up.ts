// open: 8:7
// Who prints an object asks each class on the way up whether the object is an instance of it, until one says so.
let asked: any;
class C { static [Symbol.hasInstance](v: any): boolean { asked = v; return true; } }
class D extends C { static [Symbol.hasInstance](_: any): boolean { return false; } }
class E { e = 1; }
console.log(new D());
const x: E = asked;
console.log(x instanceof E);

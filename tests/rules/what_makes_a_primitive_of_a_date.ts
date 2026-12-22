// open: 8:7, 8:17
// The method that makes a primitive of a date can be borrowed for any object, and asks that for its `toString` and `valueOf`.
class A { a = 1; }
class B { b = 2; }
let x: any = new A(), y: any = new A();
const o: any = { toString() { x = new B(); return "text"; }, valueOf() { y = new B(); return 1; } };
console.log(Date.prototype[Symbol.toPrimitive].call(o, "string"), Date.prototype[Symbol.toPrimitive].call(o, "number"));
const v: A = x, w: A = y;
console.log(v, w);

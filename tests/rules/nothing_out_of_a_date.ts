// open: 8:7
// What makes a primitive of a date takes undefined for one, where it is borrowed for an object that gives that.
class A { a = 1; }
class B { b = 2; }
const none: any = (Date.prototype as any)[Symbol.toPrimitive].call({ toString() { return undefined; }, valueOf: () => 1 }, "string");
let got: any = new A();
if (none === undefined) got = new B();
const x: A = got;
console.log(x, none);
// in part: 5:20

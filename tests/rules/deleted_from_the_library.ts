// open: 10:30, 15:29, 19:28
// A function that the program has deleted from an object of the library's may be missing there: read as a value it is
// undefined afterwards, whatever name the object had when it was deleted.
class A { a = 1; }
class B { b = 2; }
const o: any = { tag: undefined, v: new B() };

delete (Math as any).hypot;
const hypot: any = Math.hypot;
if (o.tag === hypot) { const x: A = o.v; console.log(x); }

const M: any = Math;
delete M.cbrt;
const { cbrt } = Math as any;
if (o.tag === cbrt) { const x: A = o.v; console.log(x); }

delete (Date as any).UTC;
const utc: any = Date["UTC"];
if (o.tag === utc) { const x: A = o.v; console.log(x); }

// what is still there is a function for sure
const max: any = Math.max;
if (o.tag === max) { const x: A = o.v; console.log(x); }
console.log(typeof hypot, typeof cbrt, typeof utc, typeof max);
// in part: 18:18

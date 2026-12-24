// open: 6:14, 6:34, 7:41, 8:5, 9:43, 10:5
// A function of the library's in parentheses is the same function: `(Array.prototype.slice).call(x)` and
// `(Array.prototype).slice.call(x)` borrow it as it is borrowed without them.
class A { a = 1; }
class B { b = 2; }
function use(x: A) { console.log(x.a); }
const xs = (Array.prototype.slice).call({ length: 1, 0: new B() }) as unknown[];
use(xs[0] as A);
const ys = ((Array.prototype)).slice.call({ length: 1, 0: new B() }) as unknown[];
use(ys[0] as A);
console.log((Math).max(1, 2), (Array).isArray(xs));

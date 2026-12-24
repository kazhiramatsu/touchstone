// open: 9:31
// A descriptor is asked for its getter as anything is for a property, and may have inherited one.
class A { a = 1; }
class B { b = 2; }
let n = 0;
const turn = (): A | B => (n++ % 2 ? new B() : new A()), name = ["x"].join("");
const o: any = {}, descriptor = { get: turn };
Object.defineProperty(o, name, { __proto__: descriptor } as PropertyDescriptor);
if (o.x instanceof A) { const x: A = o.x; console.log(x); }
// in part: 8:32

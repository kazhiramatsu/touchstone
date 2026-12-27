// open: 5:44, 6:7, 6:62, 6:69, 6:81
// `Object.assign` calls a setter that stands above the object: the object has the name not itself then, and a spread makes it.
class B { b = 2; }
interface O { x: B; y: B }
const src: O = { x: new B(), y: new B() }, above = { set x(v: B) { } };
const a: O = Object.assign({ __proto__: above } as {}, src), b: B = a.x, c: B = a.y;
const d: O = { __proto__: above, ...src } as O, e: B = d.x;
console.log(b, c.b, e.b);

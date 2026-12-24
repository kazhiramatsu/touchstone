// open: 2:7, 4:7, 4:19, 5:11, 7:7
const o: { a: number; b?: number } = { a: 1 };
Reflect.deleteProperty(o, "a");
const x: number = o.a; console.log(typeof x);
class C { v = 1 }
const c = new C(); Reflect.deleteProperty(c, "v");
const y: number = c.v; console.log(typeof y);

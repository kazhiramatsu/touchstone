// open: 8:7, 8:27, 8:46, 8:63, 11:7, 11:36, 12:24, 13:7
// What generators and iterators inherit from has no name, but whoever has one of them may ask for it: it is the library's, or the
// generator function's own `prototype`.
class A { a = 1; }
class B { b = 2; }
function* gives(): Generator<any> { yield new B(); }
const above: any = Object.getPrototypeOf(gives()), over: any = Object.getPrototypeOf(new Map().values()), again: any = (gives() as any).__proto__;
const g1: A = above.next, g2: A = over.next, g3: A = again.b, g4: A = again;
console.log(typeof above, typeof g1, typeof g2, g3, typeof g4);
const all: any = Object.getPrototypeOf({ });
const had: A = all.toLocaleString, t1: A = String(new A()) as any;
Reflect.deleteProperty(all, "toLocaleString");
const t2: A = (new B() as any).toLocaleString;
console.log(typeof had, t1, t2);

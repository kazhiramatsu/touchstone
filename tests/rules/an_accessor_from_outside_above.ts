// open: 4:11, 9:29
// The same on an object that another one inherits from: that has the accessor too, though nobody else has got hold of it.
class A { a = 1; }
class B { b = 2; }
class H { p: any = undefined; }
const used: { (v: A | undefined): void } = (v: any): void => { };
const twice: any = new Function("o", "k", "b", "let n = 0; Object.defineProperty(o, k, { get() { return n++ ? b : undefined; } });");
const up: any = { p: undefined }, o: any = Object.create(up); twice(up, "p", new B());
if (o.p === undefined) used(o.p);

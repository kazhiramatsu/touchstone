// no rule: 6:1, 7:1, 8:1
// `Reflect.set` with a receiver puts it on that, whatever name it is: another prototype, or a method in the place of an array's own.
class A { a = 1; }
class B { b = 2; }
const o: any = {}, xs: any = [new A()];
Reflect.set({}, "__proto__", B.prototype, o);
Reflect.set({}, "map", () => new B(), xs);
Reflect.set({}, "held", new B(), Array.prototype.push);
if (o instanceof B) { const x: A = o as any; console.log(x); }
const y: A = xs.map(1); console.log(y);
export { };

// open: 9:7, 13:7, 14:101, 14:102, 15:7, 18:7, 21:7
// An array has its length from the beginning: `Object.defineProperty` makes it another number, which it asks the value for, and gives it no
// accessor. Whatever else is behind the same expression gets a property like any other.
class A { a = 1; }
class B { b = 1; }
let seen: any = undefined;
const xs: any[] = [new A(), new B()];
Object.defineProperty(xs, "length", { value: 1, writable: false });
const one: A = xs[0], n: number = xs.length;
const by: any = { valueOf() { seen = new B(); return 1; } };
const ys: any[] = [new A(), new A()];
Reflect.defineProperty(ys, "length", { value: by });
const two: A = seen;
try { Object.defineProperty(ys, "length", { get() { return new B(); } }); } catch (e) { console.log((e as Error).name); }
const three: A = ys.length as any;
const either: any = Math.random() < 2 ? { a: 1 } : ys;
Object.defineProperty(either, "length", { value: new B(), configurable: true });
const four: A = either.length;
Object.defineProperty(either, "length", { get() { return new C(); } });
class C { c = 1; }
const five: A = either.length;
console.log(one, n, two, three, four, five);

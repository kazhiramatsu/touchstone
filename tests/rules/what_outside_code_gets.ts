// open: 6:11, 7:11, 8:7, 8:38, 8:72, 10:7, 10:50, 12:11, 13:11, 14:11, 15:7, 15:26, 15:50, 15:81, 15:123, 17:7, 17:39, 17:86, 20:11, 20:13, 21:11, 21:13, 24:44, 24:48, 25:86, 25:90
// Code that nobody here has read gets hold of what it is given and of all that can be reached from there: by a name, by a symbol,
// from an accessor, a prototype or a `constructor`, from what its calls give and throw, and from what it makes itself.
// @ts-ignore
import { value, named, symbol, getter, setter, method, above, result, thrown, made, element, deep, own, keeps, Asks, back } from "data:text/javascript,const d = (o, k) => Object.getOwnPropertyDescriptor(o, k); export const value = (o) => Object.values(o)[0], named = (o) => o.name, symbol = (o) => o[Symbol.iterator], getter = (o) => d(o, 'x').get, setter = (o) => d(o, 'x').set, method = (C) => C.prototype.method, above = (o) => Object.getPrototypeOf(o).constructor, result = (f) => f(), thrown = (f) => { try { f(); } catch (e) { return e; } }, made = (C) => new C(), element = (xs) => xs[1], deep = (o) => o.a[0].b.c, own = (o) => Object.getOwnPropertySymbols(o).map((s) => o[s])[0]; let held; export const keeps = { [Symbol.asyncIterator]() { return { next(x) { held = x; return Promise.resolve({ value: 1, done: false }); } }; } }, back = () => held; export class Asks { static [Symbol.hasInstance](x) { held = x; return true; } };";
class A { a = 1; }
class B { b = 2; }
const x1: A = value({ x: new B() }), x2: A = named({ name: new B() }), x3: A = symbol({ [Symbol.iterator]: new B() });
console.log(x1, x2, x3);
const x4: A = getter({ get x() { return 1; } }), x5: A = setter({ set x(_: any) { } });
console.log(typeof x4, typeof x5);
class C { method(): any { return 1; } }
class D { d = 4; }
class E { e = 5; }
const x6: A = method(C), x7: A = above(new D()), x8: A = result(() => new B()), x9: A = thrown(() => { throw new B(); }), x10: A = made(E);
console.log(typeof x6, x7 === D as any, x8, x9, x10);
const x11: A = element([1, new B()]), x12: A = deep({ a: [{ b: { c: new B() } }] }), x13: A = own({ [Symbol.for("own")]: new B() });
console.log(x11, x12, x13);
// what is sent through a generator to its iterator, and what is asked whether it is an instance
class F { m(b: B): void { console.log(b instanceof B); } }
class G { m(b: B): void { console.log(b instanceof B); } }
async function* through(): AsyncGenerator<any, any, any> { yield* keeps as any; }
const it = through(); await it.next(); await it.next(new F());
const f: any = back(); if (f instanceof F) f.m(new A() as any);
const asked = new G() instanceof (Asks as any), g: any = back(); if (g instanceof G) g.m(new A() as any);
console.log(asked);

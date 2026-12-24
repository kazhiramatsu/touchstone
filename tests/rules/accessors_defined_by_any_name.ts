// open: 5:31, 6:46, 7:7, 7:19, 7:53, 8:63, 8:76, 8:146, 9:25, 9:39, 10:68, 10:105, 12:148, 12:161, 14:106, 14:124, 15:116, 15:136, 17:68, 18:57, 20:55, 20:117
// An accessor that is defined under a name that is worked out is one that every name may ask for.
class A { a = 1; }
class B { b = 2; }
let got: any = new A(); const name: string = ["v"][0]!, S = Symbol("s");
const o: any = { }; Object.defineProperty(o, name, { get() { return this; }, set(x: any) { got = x; }, configurable: true }); Object.defineProperty(o, S, { get: () => new B() });
const x: A = o.v, y: A = o[S]; o.v = new B(); const z: A = got; console.log(x === o, y, z);
class C { own(): any { return this; } } Object.defineProperty(C.prototype, name, { get(this: any) { return this; } }); Reflect.defineProperty(C, name, { get: () => new B() });
const c: any = new C(), its: A = c.v, of: A = (C as any).v; console.log(its === c, of);
function F(this: any): void { } Object.defineProperty(F.prototype, name, { get: () => new B() }); const made: A = new (F as any)().v; console.log(made);
// (a function that is handed over is one, whatever has made it)
const gives = (): any => new B(), at: any = { }; for (const k of ["p", "q"]) Object.defineProperty(at, k, { get: gives, enumerable: true }); const p: A = at.p, copy: A = { ...at }.q; console.log(p, copy);
// several at once, and with a new object: here each name is written out
const all: any = Object.defineProperties({ }, { one: { get: () => new B() }, two: { value: new B() } }), one: A = all.one, two: A = all.two; console.log(one, two, all.three);
const made2: any = Object.create({ up: new B() }, { own: { get(this: any) { return this; }, enumerable: true } }), own: A = made2.own, up: A = made2.up; console.log(own === made2, up, Object.keys(made2));
// what is asked for the accessors gives them, with `this` whatever they are called with
const { get, set }: any = Object.getOwnPropertyDescriptor(o, "v"), again: A = get.call(new B()); set(new B()); console.log(again, got);
const there: any = Object.getOwnPropertyDescriptors(o), from: A = there.v.get.call(1); console.log(from);
// a descriptor's own getter runs when it is looked at
let looked: any = new A(); Object.defineProperty({ }, name, { get value() { looked = new B(); return 1; } }); const l: A = looked; console.log(l);
// in part: 5:57

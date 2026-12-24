// open: 18:7, 19:7, 21:7, 22:7, 22:42, 24:7, 25:7, 30:7, 31:25, 32:7
// What everything inherits from, as a value: compared, read, passed on, and borrowed from, by its own name as by
// `Object.getPrototypeOf([])`.
class A { a = 1; }
class B { b = 1; }
class C { c = 1; }
class D { d = 1; }
class E { e = 1; toLocaleString(): string { return "e"; } }
const O = Object.prototype, P: any = Array.prototype, F = Function.prototype, key: string = String("concat");
const same = (x: unknown, y: unknown): boolean => x === y;
console.log(same(Object.getPrototypeOf({ }), O), same(Object.getPrototypeOf([]), P), Object.getPrototypeOf(F) === O, same(Number.prototype, String.prototype));
console.log(typeof O, typeof F, typeof Symbol.prototype, Array.isArray(P), P instanceof Array, P.length, typeof P[key], key in P, Object.keys(O).length);
console.log([Object, Array, Function, String, Number, Boolean, BigInt, RegExp, Int32Array].map((f) => typeof f).join(), Boolean.prototype.valueOf(), Object.getOwnPropertyNames(O).includes("toString"));
console.log(F() === undefined, (Function.prototype as any)(new A()) === undefined, O.hasOwnProperty("x"), Array.prototype.slice().length, Object.isFrozen(Object.prototype));
let made = 0;
F(made++, [1].map(() => made++));
console.log(made);
const none: A = (O as any).a;
const read: A = P[key];
// a method that is taken from a constant for one is that method, whatever else is done with the constant
const through: A = P.find.call([new B()], () => true);
const mapped: B = P.map.call([new A()], (x: A) => x)[0];
// and by its path it is what it is
const found: A = Array.prototype.find.call([new B()], () => true) as any;
const good: A = Array.prototype.find.call([new A()], () => true) as any;
console.log(none, read, through, mapped, found, good, O.hasOwnProperty.call({ a: 1 }, "a"), new E());
// what it is given is worked out all the same
let kept: any, told: any;
F(kept = new B());
const given: A = kept;
String.prototype.concat({ toString() { told = new B(); return ""; } } as any);
const asked: A = told;
console.log(given, asked);
// in part: 9:55, 13:13, 13:97

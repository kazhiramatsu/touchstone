// open: 9:45, 10:48, 11:54, 12:57, 13:54, 14:7, 14:48, 15:54, 16:7, 16:57, 18:34, 19:40, 20:48, 21:61, 24:94, 26:7, 26:64, 27:7, 27:34, 27:69, 27:96, 28:7, 28:59, 30:42, 30:78, 30:115, 32:7, 32:52, 32:89, 34:53, 35:13, 35:102, 36:13
// `call`, `apply`, `bind` and `Reflect.apply` of a function of the program: who is `this`, what comes to which parameter, and
// what comes back.
class A { a = 1; }
class B { b = 2; }
function whose(this: any, ..._xs: any[]): any { return this; }
function first(this: any, x?: any): any { return x; }
const second = (_x?: any, y: any = new A(), ...rest: any[]): any => rest[0] ?? y;
const a1: A = whose.call(new A(), new B()), b1: A = whose.call(new B(), new A());
const a2: A = whose.apply(new A(), [new B()]), b2: A = whose.apply(new B());
const a3: A = whose.bind(new A(), new B())(new B()), b3: A = whose.bind(new B())(new A());
const a4: A = Reflect.apply(whose, new A(), [new B()]), b4: A = Reflect.apply(whose, new B(), []);
const a5: A = first.call(new B(), new A(), new B()), b5: A = first.call(new A(), new B());
const a6: A = first.apply(new B(), [new A()]), b6: A = first.apply(new A(), [new B()]);
const a7: A = first.bind(new B(), new A())(new B()), b7: A = first.bind(new A())(new B());
const a8: A = Reflect.apply(first, new B(), [new A()]), b8: A = Reflect.apply(first, new A(), [new B()]);
// nothing given, a default, what follows
const a9: A = second.call(null), b9: A = second.call(null, undefined, new B());
const a10: A = second.apply(null, []), b10: A = second.apply(null, [undefined, undefined, new B()]);
const a11: A = second.bind(null, undefined)(), b11: A = second.bind(null, undefined, undefined)(new B());
const a12: A = (first as any).apply(null, null) ?? new A(), b12: A = (whose as any).bind(new B(), 1, 2)();
// a bound function has its own `this` whatever it is called with, and gets what it was bound to first
const bound: any = whose.bind(new A()), twice: any = first.bind(null, new A()).bind(new B(), new B());
const a13: A = bound.call(new B()), a14: A = bound.bind(new B())(), a15: A = twice(new B()), b13: A = first.bind(null).bind(null, new B())();
// from an array that is taken apart, from what only looks like an array, and from one with a getter
const b14: A = first.call(...([null, new B()] as [any, any])), a16: A = first.call(...([new B(), new A()] as [any, any]));
const b15: A = first.apply(null, { length: 1, 0: new B() } as any), b16: A = first.apply(null, { length: 1, get 0(): any { return new B(); } } as any);
const b17: A = (first as any).bind(...[null, new B()])(), b18: A = (whose as any).apply(...[new B(), []]);
// where there may be nothing to call
const some: any = [first, undefined][0], b19: A = some?.call(null, new B()), b20: A = some.call?.(null, new B()), a17: A = some?.apply(null, [new A()]);
// handed on to the library
const b21: A = [new B()].map(first.bind(null))[0], b22: A = [1].map(whose, new B())[0], a18: A = [1].map(whose.bind(new A()), new B())[0];
let kept: any; const keep: any = function (this: any, x: any): void { kept = this.k ?? x; };
[new A()].forEach(keep.bind({ k: new B() })); const b23: A = kept;
console.log([a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11, a12, a13, a14, a15, a16, a17, a18].every((x) => x instanceof A));
console.log([b1, b2, b3, b4, b5, b6, b7, b8, b9, b10, b11, b12, b13, b14, b15, b16, b17, b18, b19, b20, b21, b22, b23].every((x: any) => x instanceof B));

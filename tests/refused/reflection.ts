// no rule: 8:1, 11:1, 12:1, 13:1, 14:1, 15:1, 16:1, 17:57, 18:5, 21:1, 22:1, 23:7, 25:1, 26:1, 28:31
// What looks into objects, or changes what reading, storing or calling means: prototypes, what `Object` has in other ways than by
// its name, some of the library's symbols, `eval`. None has a rule, by any way.
class A { a: string = "a"; }
class B { b: string = "b"; }
const x: any = new A(), y: any = new B();
const P: any = Proxy;
Object["assign"](x, y);
const { assign } = Object;
const O: any = Object;
({} as any).constructor.assign(x, y);
(x as any).constructor.constructor("return 1");
Object.setPrototypeOf(A, B);
(() => 1 as any).__proto__ = B.prototype;
x.__defineGetter__("a", () => y);
x.__defineSetter__("a", (v: any) => { });
let Either: any = class { }; Either = class { a = 1; }; class H extends Either { }
[y][Symbol.unscopables as any];
A.prototype.a = y;
(A as any).prototype.m = () => y;
Array.prototype.push = null as any;
eval("1");
y.m = eval;
const step: any = [1].values().next(), steps: any = [1].values();
step.constructor.defineProperty(x, "a", { get: () => y });
steps.constructor.from([y]);
// (it might be given a receiver)
const get: any = Reflect.get; get({ a: y }, "a");

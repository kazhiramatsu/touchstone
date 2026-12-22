// no rule: 7:1, 8:16, 9:1, 9:6, 10:1, 11:1, 12:1, 13:20, 14:16, 15:1, 16:1, 17:1, 18:1, 19:1, 20:1, 21:1, 22:57, 23:1, 24:1, 25:1, 26:1, 27:5, 30:1, 31:1, 32:1, 33:1, 34:1, 35:7, 35:13, 36:1, 38:1, 39:1, 40:1
// What looks into objects, or changes what reading, storing or calling means: a proxy, prototypes, `Object` and `Reflect` with
// a receiver, some of the library's symbols, code from a text. None has a rule, by any way.
class A { a: string = "a"; }
class B { b: string = "b"; }
const x: any = new A(), y: any = new B(), keys: string[] = ["a"];
new Proxy(x, {});
const P: any = Proxy;
new (globalThis as any).Proxy(x, {});
Reflect.set(x, "a", y, y);
Reflect.construct(B, [], A);
Object["assign"](x, y);
const { assign } = Object;
const O: any = Object;
({} as any).constructor.assign(x, y);
(x as any).constructor.constructor("return 1");
Object.setPrototypeOf(A, B);
(() => 1 as any).__proto__ = B.prototype;
Object.create(keys);
x.__defineGetter__("a", () => y);
x.__defineSetter__("a", (v: any) => { });
let Either: any = class { }; Either = class { a = 1; }; class H extends Either { }
structuredClone(x, { transfer: [y] });
Map.groupBy([y], (v: any) => v);
(Map as any).groupBy([y], (v: any) => v);
new WeakRef(y);
[y][Symbol.unscopables as any];
A.prototype.a = y;
(A as any).prototype.m = () => y;
Array.prototype.push = null as any;
Function.prototype.apply.call(x, y, []);
eval("1");
(A as any)[keys.join()] = y;
x[keys.join()]();
y.m = eval; y[keys.join()](1);
new Function("return 1");
const step: any = [1].values().next(), steps: any = [1].values();
step.constructor.defineProperty(x, "a", { get: () => y });
steps.constructor.from([y]);
Reflect.get(x, "a", y);

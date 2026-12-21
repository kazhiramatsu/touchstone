// no rule: 7:1, 8:16, 9:1, 9:6, 10:1, 11:1, 12:1, 13:20, 14:16, 15:1, 16:1, 17:1, 18:1, 19:1, 20:1, 21:1, 21:15, 22:1, 22:15, 23:1, 24:1, 25:4, 26:4, 27:11, 27:108, 28:1, 29:1, 30:1, 31:1, 32:5, 33:4, 34:4, 35:1, 36:1, 37:1, 38:1, 39:1, 40:1, 41:1, 42:1, 43:1, 44:1, 45:7, 45:13, 46:1, 48:1, 49:1, 50:1
// What looks into objects, or changes what reading, storing or calling means: a proxy, accessors, prototypes, `Object` and
// `Reflect` with a receiver or an accessor of a name worked out, symbols, code from a text. None has a rule, by any way.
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
Object.assign.call(null, x, y);
Object.defineProperty(x, keys[0]!, { get: () => y });
Object.defineProperties(x, { a: { get: () => y } });
Object.setPrototypeOf(x, B.prototype);
x.__proto__ = B.prototype;
Object.create(A.prototype);
x.__defineGetter__("a", () => y);
x.__defineSetter__("a", (v: any) => { });
({ get [keys[0]!]() { return y; } });
({ set [keys[0]!](v: any) { } });
class G { static [keys[0]!](): any { return y; } } let Either: any = class { }; Either = class { a = 1; }; class H extends Either { }
structuredClone(x, { transfer: [y] });
Map.groupBy([y], (v: any) => v);
(Map as any).groupBy([y], (v: any) => v);
new WeakRef(y);
[y][Symbol.unscopables as any];
({ [Symbol.hasInstance]: () => true });
({ [Symbol.toPrimitive]: () => y });
A.prototype.a = y;
(A as any).prototype.m = () => y;
Array.prototype.push = null as any;
Function.prototype.apply.call(x, y, []);
((v: any) => v).call(null, y);
((v: any) => v).apply(null, [y]);
((v: any) => v).bind(null, y);
eval("1");
(A as any)[keys.join()] = y;
x[keys.join()]();
y.m = eval; y[keys.join()](1);
new Function("return 1");
const step: any = [1].values().next(), steps: any = [1].values();
step.constructor.defineProperty(x, "a", { get: () => y });
steps.constructor.from([y]);
Reflect.get(x, "a", y);

// no rule: 7:1, 8:16, 9:1, 9:6, 10:1, 11:1, 12:1, 13:1, 14:20, 15:16, 16:1, 17:1, 18:1, 19:1, 20:1, 21:1, 22:1, 22:15, 23:1, 24:1, 25:1, 26:1, 27:1, 28:1, 29:4, 30:4, 31:4, 32:11, 32:97, 33:1, 34:1, 35:1, 36:1, 37:1, 38:1, 39:1, 39:5, 40:4, 41:4, 42:1, 43:1, 44:1, 45:1, 46:1, 47:1, 48:1, 49:1, 50:1, 51:1, 52:1, 53:1, 55:1, 56:1
// What looks into objects, or changes what reading, storing or calling means: a proxy, accessors, prototypes, the functions
// of `Object` and `Reflect`, symbols, code from a text. None has a rule, by whatever way the program comes to it.
class A { a: string = "a"; }
class B { b: string = "b"; }
const x: any = new A(), y: any = new B(), keys: string[] = ["a"];
new Proxy(x, {});
const P: any = Proxy;
new (globalThis as any).Proxy(x, {});
Reflect.set(x, "a", y);
Reflect.construct(B, [], A);
Object.assign(x, y);
Object["assign"](x, y);
const { assign } = Object;
const O: any = Object;
({} as any).constructor.assign(x, y);
(x as any).constructor.constructor("return 1");
Object.assign.call(null, x, y);
Object.defineProperty(x, "a", { get: () => y });
Object.defineProperties(x, {});
Object.setPrototypeOf(x, B.prototype);
x.__proto__ = B.prototype;
Object.create(A.prototype);
Object.fromEntries([["a", y]]);
Object.entries(x);
Object.freeze(x);
x.__defineGetter__("a", () => y);
x.__defineSetter__("a", (v: any) => { });
({ get [keys[0]!]() { return y; } });
({ set [keys[0]!](v: any) { } });
({ [keys[0]!]: y });
class G { static [keys[0]!]: any = y; } let Either: any = class { }; Either = class { a = 1; }; class H extends Either { }
structuredClone(x);
Map.groupBy([y], (v: any) => v);
(Map as any).groupBy([y], (v: any) => v);
new WeakRef(y);
Array.from([y]);
Array.of(y);
[y][Symbol.unscopables as any];
({ [Symbol.hasInstance]: () => true });
({ [Symbol.toPrimitive]: () => y });
A.prototype.a = y;
(A as any).prototype.m = () => y;
Array.prototype.push = null as any;
String.prototype.trim.call(x);
((v: any) => v).call(null, y);
((v: any) => v).apply(null, [y]);
((v: any) => v).bind(null, y);
eval("1");
new Function("return 1");
delete x.a;
x[keys[0]!] = y;
x[keys[0]!];
const step: any = [1].values().next(), steps: any = [1].values();
step.constructor.defineProperty(x, "a", { get: () => y });
steps.constructor.from([y]);

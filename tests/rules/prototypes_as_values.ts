// open: 7:3, 7:3, 8:3, 8:3, 12:3, 12:3, 15:7, 16:7, 17:7, 18:7, 19:7, 19:27, 20:7, 23:7, 23:20, 23:20, 23:39, 23:51, 23:69, 23:80, 23:80, 24:84, 24:101, 26:14, 31:36, 36:68, 36:84, 36:111, 36:123, 36:123, 37:7, 37:76, 37:97, 37:110, 38:148
// A class's prototype is a value: it has the class's methods and accessors, which run with it for `this`, and the class for
// its `constructor`; Object.getPrototypeOf and `__proto__` give it, and the prototype or the class above it. No class type
// takes it, for it has none of an instance's fields.
class Base {
  b = 1;
  m(): Base { return this; }
  get g(): Base { return this; }
}
class Sub extends Base {
  s = 2;
  n(): Sub { return this; }
}
const sub = new Sub();
const proto: Sub = Sub.prototype;
const above: Base = Object.getPrototypeOf(Sub.prototype);
const viaOf: Sub = Object.getPrototypeOf(sub);
const viaName: Sub = (sub as any).__proto__;
const fromReflect: Base = Reflect.getPrototypeOf(new Base()) as Base;
const top: Base = Object.getPrototypeOf(Base.prototype);
console.log(proto === viaOf, viaOf === viaName, above === Base.prototype, typeof top, fromReflect === Base.prototype);
// what the prototype's methods and getters give, with the prototype for `this`
const self: Base = Sub.prototype.m(), got: Base = Base.prototype.g, own: Sub = Sub.prototype.n();
console.log(self === Sub.prototype, got === Base.prototype, own === Sub.prototype, Sub.prototype.s, Base.prototype.b);
// its constructor makes instances
const Made = Sub.prototype.constructor as typeof Sub, made: Sub = new Made();
console.log(made instanceof Sub, Sub.prototype instanceof Base, Base.prototype instanceof Base, Sub.prototype instanceof Sub);
// (a class's own prototype is no instance of it; one below it is)
const tried: unknown = Base.prototype, below: unknown = Sub.prototype;
if (tried instanceof Base) { const never: Base = tried; console.log(never); }
if (below instanceof Base) { const passes: Base = below; console.log(passes); }
// the class above a class, and a class with none
const Parent = Object.getPrototypeOf(Sub) as typeof Base, parent: Base = new Parent();
console.log(Parent === Base, typeof Object.getPrototypeOf(Base), parent instanceof Base);
// what a descriptor gives of the prototype's own properties: the class's methods, its getters
const desc = Object.getOwnPropertyDescriptor(Sub.prototype, "n")!, borrowed = { n: desc.value as () => Sub }, back: Sub = borrowed.n();
const getter = Object.getOwnPropertyDescriptor(Base.prototype, "g")!.get!, holder = { getter }, gave: Base = holder.getter();
console.log(back === borrowed as unknown, gave === holder as unknown, typeof Sub.prototype, Object.keys(Sub.prototype).length, JSON.stringify({ ...Sub.prototype }));
// in part: 36:7, 36:84, 37:16

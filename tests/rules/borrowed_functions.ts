// open: 6:7, 7:7, 10:7, 12:7, 13:7, 14:60, 15:7, 16:7, 18:7, 18:38, 20:7, 21:7, 24:24, 24:60, 24:60, 27:66
// A method is a function. Where it was read says nothing about the receiver at the call.
class A { a = 1; }
class B { b = 2; }
const value = Object.prototype.valueOf;
const one: A = value.call(new B()) as any;
const two: A = value.apply(new B(), []) as any;
const take = value.bind(new B());
const other = { take };
const three: A = other.take() as any;
const four: A = Reflect.apply(value, new A(), []) as any;
const five: A = Reflect.apply(Object.prototype.valueOf, new B(), []) as any;
const key = { toString() { return "x"; } };
const ask = Object.prototype.hasOwnProperty.bind({ x: 1 }, key);
const six: A = ask() as any;
const list = { get length() { return { valueOf() { return 1; } }; }, get 0() { return { toString() { return "x"; } }; } };
const pie = Object.prototype.propertyIsEnumerable;
const seven: A = pie.apply({ x: 1 }, list as any) as any;
const eight: A = Object.prototype.valueOf.call(new A()) as any;
const box: A = value.call("abc") as any;
const tag: A = Object.prototype.toString.apply(null, []) as any;
console.log(one, two, three, four, five, six, seven, eight, typeof box, tag);
console.log(Object.prototype.isPrototypeOf.call(new B(), new A()));
console.log(value.call(...([new B()] as [B])), value.apply(...([new B(), []] as [B, []])));
const spread = Object.prototype.hasOwnProperty.bind(...([{ a: 1 }, { toString() { return "a"; } }] as [any, any]));
console.log(spread());
console.log(Object.prototype.propertyIsEnumerable.bind({ y: 2 })({ toString() { return "y"; } }));
try { value.call(null); } catch (e) { console.log(e instanceof TypeError); }
try { value.call(undefined); } catch (e) { console.log(e instanceof TypeError); }

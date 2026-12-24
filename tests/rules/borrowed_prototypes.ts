// open: 5:7, 6:15, 7:7, 7:28, 8:7, 8:17, 10:7, 11:7, 12:39, 12:51
// Every use of the prototype is to read a method. The receiver comes later.
class A { a = 1; }
class B { b = 2; }
const P = Array.prototype, O = Object.prototype;
const slice = P.slice;
const part: A = slice.call({ length: 1, 0: new B() })[0];
const item: A = P.map.call([new B()], (v: any) => v)[0];
const value = O.valueOf.bind(new B());
const boxed: A = value() as any;
const again: A = Reflect.apply(O.valueOf, new B(), []) as any;
console.log(part, item, boxed, again, P.map.name, P.map.length, typeof O.valueOf);

// open: 14:7, 14:19, 14:31, 14:45
// Only classes have an accessor for `[Symbol.toStringTag]` here. The library's `toString` runs it, called on the object, by `super`
// or borrowed, and so does an array's: with the object for its `this`, wherever the method was found.
class A { a = 1; }
class B { b = 2; }
let one: any = new A(), two: any = new A(), three: any = new A(), four: any = new A(), never: any = new A();
class One { get [Symbol.toStringTag](): string { one = new B(); return "one"; } }
class Above { }
class Two extends Above { get [Symbol.toStringTag](): string { two = new B(); return "two"; } override toString(): string { return super.toString(); } }
class Three { get [Symbol.toStringTag](): string { three = new B(); return "three"; } }
class Four { get [Symbol.toStringTag](): string { four = new B(); return "four"; } }
class Never { get [Symbol.toStringTag](): string { never = new B(); return "never"; } }
console.log(String(new One()), new Two().toString(), Array.prototype.toString.call(new Three()), Object.prototype.toString.call(new Four()), typeof new Never());
const x: A = one, y: A = two, z: A = three, v: A = four, w: A = never;
console.log(x, y, z, v, w);

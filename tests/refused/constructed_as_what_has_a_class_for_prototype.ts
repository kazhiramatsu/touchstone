// no rule: 4:1
// What stands under `prototype` may be a function. (That goes out then with all that is found from there, and code that nobody has read
// may make an object of `f`, whose prototype is one: that has no rule.)
class A { a = 1; }
class B { b = 2; }
class Made { m(): any { return new A(); } }
const f: any = function (): void { }; f.prototype = class { static m(): any { return new B(); } };
const x: A = (Reflect.construct(Made, [], f) as any).m();

// open: 5:11, 6:11, 7:1, 7:14, 9:51
// tested: ; open: 5:11, 6:11, 7:1, 7:14, 9:19, 9:51
// What stands under `prototype` may be a function. (That goes out then with all that is found from there, and code that nobody has read
// may make an object of `f`.)
class A { a = 1; }
class B { b = 2; }
class Made { m(): any { return new A(); } }
const f: any = function (): void { }; f.prototype = class { static m(): any { return new B(); } };
const made: any = Reflect.construct(Made, [], f), x: A = made.m();

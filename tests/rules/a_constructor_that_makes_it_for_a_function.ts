// open: 5:11, 6:11, 7:1, 7:14, 7:36, 7:43, 7:78
// tested: ; open: 5:11, 6:11, 7:1, 7:14, 7:36, 7:43, 7:78, 9:20
// What `Reflect.construct` makes for another function inherits from what stands under `prototype` there, for the constructor as well that runs then.
// That may be a class or a function, with what is static there.
class A { a = 1; }
class B { b = 2; }
class Made { constructor() { const n: A = this.m(); console.log(typeof n); } m(): any { return new A(); } }
const f: any = function (): void { }; f.prototype = class { static m(): any { return new B(); } };
console.log(typeof Reflect.construct(Made, [], f));
export {};

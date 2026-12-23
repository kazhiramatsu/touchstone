// open: 6:1, 9:40
// tested: ; open: 6:1, 8:16, 9:40
// (where no object stands under `prototype` it inherits what every object does)
class A { a = 1; }
class B { b = 2; }
class C { m(): any { return new B(); } }
const f: any = function (): void { }; f.prototype = 1;
const c: any = Reflect.construct(C, [], f);
{ const x: any = c.m ?? new A(); const y: A = x; }

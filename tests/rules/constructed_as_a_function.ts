// open: 6:1, 9:7
// tested: ; open: 6:1, 8:16, 9:7
// (every function has a `prototype`, if nobody names it)
class A { a = 1; }
class B { b = 2; }
class Made { m(): any { return new A(); } }
function Other(this: any): void { }
const o: any = Reflect.construct(Made, [], Other as any);
const x: A = o.m ?? new B();

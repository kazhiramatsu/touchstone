// open: 5:1, 5:14, 5:36, 5:54, 6:15, 8:7, 10:7
// (as a value it may be called with any)
class A { a = 1; }
class B { b = 2; }
class Made { constructor() { const x: Made = this; } m(): any { return new A(); } }
class Other { m(): any { return new B(); } }
const make: any = Reflect.construct;
const x: A = make(Made, [], Other).m();
function F(this: any, x: any): void { this.k = x; }
const y: A = make(F, [new B()]).k;

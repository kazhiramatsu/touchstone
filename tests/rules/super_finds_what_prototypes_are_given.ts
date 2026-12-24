// open: 10:3, 10:22, 11:3, 11:23, 12:3, 14:14, 17:5, 18:1, 18:20, 18:47, 19:5, 21:5, 22:23, 26:28, 28:49, 30:15, 43:143, 46:7, 46:22
// What a program stores on a prototype, or defines there, `super` finds in the methods of the classes below: a method put in
// another's place on the class above or on one above that, and a getter, which runs with the receiver for `this`; also where
// the getter is defined only after `super` has looked at a prototype that has been given something else. (So it is for what
// finds the getter without `super`, in the instance itself or in what stands above it.)
class B { b = 1; }
class Grand { g(): Grand { return this; } }
class Base extends Grand { m(): Base { return this; } get got(): Base { return this; } }
class Sub extends Base {
  m(): Base { return super.m(); }
  g(): Grand { return super.g(); }
  get got(): Base { return super.got; }
}
function use(x: Grand): void { console.log(x instanceof Grand, x); }

const s = new Sub();
use(s.m());
Base.prototype.m = function (): Base { return new B() as unknown as Base; };
use(s.m());
(Grand.prototype as any).g = function (): unknown { return new B(); };
use(s.g());
Object.defineProperty(Base.prototype, "got", { get(this: Base): unknown { return this instanceof Sub ? new B() : this; }, configurable: true });
use(s.got);

class Base2 { get got(): Base2 { return this; } }
class Sub2 extends Base2 { get got(): Base2 { return super.got; } }
(Base2.prototype as any).other = 1;
function define(): void { Object.defineProperty(Base2.prototype, "got", { get(): unknown { return new B(); }, configurable: true }); }
function later(): void { define(); }
function use2(x: Base2): void { console.log(x instanceof Base2, x); }
const s2 = new Sub2();
void s2.got;
later();
use2(s2.got);

class A { a = "a"; }
class Low extends A { low = "l"; }
(A.prototype as any).other = 1;
(Low.prototype as any).other = 2;
const own: any = new A(), low: any = new Low();
void own.k;
void low.k;
function define3(): void { Object.defineProperty(own, "k", { get(): unknown { return new B(); }, configurable: true }); Object.defineProperty(Low.prototype, "k", { get(): unknown { return new B(); }, configurable: true }); }
function later3(): void { define3(); }
later3();
const k1: A = own.k, k2: A = low.k;
console.log(k1 instanceof A, k2 instanceof A);

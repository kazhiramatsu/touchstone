// open: 9:3, 10:3, 11:3, 13:14, 17:1, 17:20, 17:47, 21:23, 25:28, 27:49, 29:15
// What a program stores on a prototype, or defines there, `super` finds in the methods of the classes below: a method put in
// another's place on the class above or on one above that, and a getter, which runs with the receiver for `this`; also where
// the getter is defined only after `super` has looked at a prototype that has been given something else.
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

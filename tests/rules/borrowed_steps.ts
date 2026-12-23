// open: 9:44
// The next step of an array's iterator that something else has borrowed asks that for its length, and the length for a number.
class A { a = 1; }
class B { b = 1; }
const used: { (v: A): void } = (v: any): void => { void v; };
const there: any = new B(), p: any = { a: new A() };
const like: any = { length: { valueOf(): number { p.a = there; return 1; } } };
const steps: any = Array.prototype.values.call(like);
if (p.a instanceof A) { steps.next(); used(p.a); }

// open: 4:11, 5:1, 5:18, 8:1, 9:1, 9:11, 10:1, 14:9, 15:9, 16:9, 17:9, 18:7, 18:34, 21:9, 24:9, 27:9, 30:9, 33:9, 36:9, 39:9
// What gets `Object.prototype` for its prototype has nothing of its class's from then on, but what everything has.
class A { a = 1; }
class B { b = 2; }
class C { c = 3; m(): A { return new A(); } toString(): string { return "c"; } }
class D { d = 4; m(): A { return new A(); } }
class E { e = 5; n(): any { return super.valueOf(); } }
class F { f = 6; }
class G { valueOf(): any { return new A(); } }
class H { h = 7; }
const one: any = new C();
Object.setPrototypeOf(one, Object.prototype);
try { { const y: A = one.m(); console.log(y); } } catch { }
{ const y: A = one.m; console.log(y); }
{ const y: A = one.toString; console.log(y); }
{ const y: A = one.constructor; console.log(y); }
{ const y: A = Object.getPrototypeOf(one); console.log(y); }
const cast: C = one; console.log(cast.c);
const two = new D();
Object.setPrototypeOf(D.prototype, { found: new B() });
{ const y: A = (two as any).found; console.log(y); }
Reflect.setPrototypeOf(D.prototype, Object.prototype);
{ const y: A = two.m(); console.log(y); }
{ const y: A = Object.getPrototypeOf(Object.getPrototypeOf(two)); console.log(y); }
const three: any = new E();
Object.setPrototypeOf(E.prototype, Object.prototype);
{ const y: A = three.n(); console.log(y); }
const four: any = { x: new B() };
Object.setPrototypeOf(four, Object.prototype);
{ const y: A = four.x; console.log(y); }
(Object.prototype as any).late = new B();
const five: any = Object.setPrototypeOf(new F(), Object.prototype);
{ const y: A = five.late; console.log(y); }
// (it is the object itself that this gives now)
const six: any = Object.setPrototypeOf(new G(), Object.prototype);
{ const y: A = six.valueOf(); console.log(y); }
const seven: any = Object.setPrototypeOf(new H(), Object.prototype);
Object.getPrototypeOf(seven).everywhere = new B();
{ const y: A = ({ } as any).everywhere; console.log(y); }
